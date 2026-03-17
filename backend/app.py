from flask import Flask, request, jsonify
from flask_cors import CORS
from predictor import get_safety_prediction, get_all_locations
from dotenv import load_dotenv
import os
import bcrypt
import jwt
import datetime
from functools import wraps
from pymongo import MongoClient
from bson.objectid import ObjectId
import pandas as pd
import numpy as np
import faiss
import pickle
import google.generativeai as genai
from sentence_transformers import SentenceTransformer # ADDED: Local embeddings

# Load environment variables
load_dotenv()

app = Flask(__name__)

# VERY IMPORTANT FIX: Explicitly allow CORS and Preflight (OPTIONS) requests
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

# ==========================================
# MONGODB SETUP
# ==========================================
MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017/tourist_safety")
client = MongoClient(MONGO_URI)
db = client.tourist_safety
users_collection = db.users
checks_collection = db.safety_checks

SECRET_KEY = os.environ.get("JWT_SECRET", "super-secret-key")

# ==========================================
# RAG CHATBOT SETUP (FAISS + GEMINI)
# ==========================================
genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))
chat_model = genai.GenerativeModel(model_name="gemini-2.5-flash")

# Load Vector Database and Chunks into memory
DB_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'db')
INDEX_PATH = os.path.join(DB_DIR, 'ncrb_index.faiss')
CHUNKS_PATH = os.path.join(DB_DIR, 'ncrb_chunks.pkl')

try:
    print("Loading RAG Vector Database...")
    faiss_index = faiss.read_index(INDEX_PATH)
    with open(CHUNKS_PATH, 'rb') as f:
        document_chunks = pickle.load(f)
    print("Vector DB loaded successfully!")
    
    # Load the local embedding model for user queries
    print("Loading local embedding model (all-MiniLM-L6-v2)...")
    embedder = SentenceTransformer('all-MiniLM-L6-v2')
    print("Chatbot is ready!")
    
except Exception as e:
    print(f"Warning: Could not load Vector DB or Embedder. Run build_vector_db.py first! Error: {e}")
    faiss_index = None
    document_chunks = []
    embedder = None

def get_relevant_context(query, top_k=5):
    """Embeds the user query locally and searches FAISS for the most relevant chunks."""
    if faiss_index is None or embedder is None:
        return ""
        
    # 1. Embed the user's query locally (NO GEMINI API CALL HERE!)
    query_vector = embedder.encode([query]).astype('float32')
    
    # 2. Search the FAISS index
    distances, indices = faiss_index.search(query_vector, top_k)
    
    # 3. Retrieve the actual text chunks
    relevant_chunks = [document_chunks[i] for i in indices[0] if i < len(document_chunks)]
    
    # Combine the chunks into a single context string
    return "\n\n...\n\n".join(relevant_chunks)

# ==========================================
# AUTHENTICATION MIDDLEWARE
# ==========================================
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        # Always allow OPTIONS requests to pass through without a token for preflight checks
        if request.method == 'OPTIONS':
            return jsonify({}), 200
            
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Token is missing!'}), 401
        
        try:
            token = token.split(" ")[1] # Remove 'Bearer '
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            current_user = users_collection.find_one({"_id": ObjectId(data["user_id"])})
        except Exception as e:
            return jsonify({'error': 'Token is invalid or expired!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

# ==========================================
# USER AUTHENTICATION ROUTES
# ==========================================
@app.route('/api/register', methods=['POST', 'OPTIONS'])
def register():
    if request.method == 'OPTIONS':
        return jsonify({}), 200
        
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')

    if users_collection.find_one({"email": email}):
        return jsonify({"error": "Email already exists"}), 400

    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
    
    user_id = users_collection.insert_one({
        "name": name,
        "email": email,
        "password": hashed_password,
        "created_at": datetime.datetime.utcnow()
    }).inserted_id

    return jsonify({"message": "User registered successfully!"}), 201

@app.route('/api/login', methods=['POST', 'OPTIONS'])
def login():
    if request.method == 'OPTIONS':
        return jsonify({}), 200
        
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = users_collection.find_one({"email": email})
    
    if user and bcrypt.checkpw(password.encode('utf-8'), user['password']):
        token = jwt.encode({
            'user_id': str(user['_id']),
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7) # Token lasts 7 days
        }, SECRET_KEY, algorithm="HS256")
        
        return jsonify({
            "token": token, 
            "name": user['name'],
            "email": user['email']
        }), 200

    return jsonify({"error": "Invalid email or password"}), 401

# ==========================================
# CORE SAFETY ROUTES
# ==========================================
@app.route('/api/locations', methods=['GET', 'OPTIONS'])
def locations():
    if request.method == 'OPTIONS':
        return jsonify({}), 200
    return jsonify(get_all_locations()), 200

@app.route('/api/predict-safety', methods=['POST', 'OPTIONS'])
@token_required # ONLY LOGGED IN USERS CAN DO THIS NOW!
def predict_safety(current_user):
    try:
        data = request.get_json()
        
        state = data.get("state")
        district = data.get("district")
        address = data.get("address", "General Area")
        travel_time = data.get("time", "Not specified")
        travel_date = data.get("date") # We need the date for the feedback reminder!
        group_info = data.get("group_info", {})
        
        # 1. Get prediction from ML + Gemini
        result, status_code = get_safety_prediction(state, district, address, travel_time, group_info)
        
        if status_code == 200:
            # 2. Save it to MongoDB, linked to this user
            checks_collection.insert_one({
                "user_id": current_user['_id'],
                "state": state,
                "district": district,
                "address": address,
                "travel_date": travel_date,
                "travel_time": travel_time,
                "group_info": group_info,
                "prediction": result,
                "feedback_status": "pending", # 'pending', 'submitted', or 'dismissed'
                "feedback_data": None,
                "created_at": datetime.datetime.utcnow()
            })
            
        return jsonify(result), status_code

    except Exception as e:
        return jsonify({"error": f"An error occurred: {str(e)}"}), 500

# ==========================================
# FEEDBACK SYSTEM ROUTES
# ==========================================
@app.route('/api/pending-feedback', methods=['GET', 'OPTIONS'])
@token_required
def get_pending_feedback(current_user):
    """Fetches trips that have reached or passed their travel date but have no feedback."""
    today = datetime.datetime.now().strftime('%Y-%m-%d')    
    pending_checks = checks_collection.find({
        "user_id": current_user['_id'],
        "feedback_status": "pending",
        "travel_date": {"$lte": today} # Changed to $lte so it triggers on the day of travel!
    })
    
    # Format for JSON response
    results = []
    for check in pending_checks:
        check['_id'] = str(check['_id']) # Convert Mongo ID to string
        check['user_id'] = str(check['user_id'])
        results.append(check)
        
    return jsonify(results), 200

@app.route('/api/submit-feedback', methods=['POST', 'OPTIONS'])
@token_required
def submit_feedback(current_user):
    data = request.get_json()
    check_id = data.get("check_id")
    feedback_text = data.get("feedback_text")
    actual_safety_rating = data.get("actual_rating") # e.g., 1 to 5 stars
    accuracy_rating = data.get("accuracy_rating") # New field from updated frontend
    
    result = checks_collection.update_one(
        {"_id": ObjectId(check_id), "user_id": current_user['_id']},
        {"$set": {
            "feedback_status": "submitted",
            "feedback_data": {
                "text": feedback_text,
                "actual_rating": actual_safety_rating,
                "accuracy_rating": accuracy_rating,
                "submitted_at": datetime.datetime.utcnow()
            }
        }}
    )
    
    if result.modified_count == 1:
        return jsonify({"message": "Feedback submitted successfully!"}), 200
    return jsonify({"error": "Check not found or unauthorized"}), 404

# ==========================================
# INSIGHTS ROUTE
# ==========================================
@app.route('/api/insights', methods=['GET', 'OPTIONS'])
def get_insights():
    if request.method == 'OPTIONS':
        return jsonify({}), 200
        
    try:
        # Load the historical dataset
        ipc_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'ipc_final_with_population.csv')
        df = pd.read_csv(ipc_path)

        # Group by Year and sum the specific columns for our 4 main categories
        yearly_data = df.groupby('YEAR').sum(numeric_only=True).reset_index()

        # Map the raw columns to your 4 UI categories
        insights = {
            "violent": [],
            "sexual": [],
            "property": [],
            "fraud": []
        }

        for index, row in yearly_data.iterrows():
            year = str(int(row['YEAR']))
            
            # Violent Crimes
            violent_total = int(row.get('MURDER', 0) + row.get('ATTEMPT_TO_MURDER', 0) + 
                                row.get('RIOTS', 0) + row.get('HURT/GREVIOUS_HURT', 0) + row.get('KIDNAPPING_AND_ABDUCTION', 0))
            
            # Sexual Crimes
            sexual_total = int(row.get('RAPE', 0) + row.get('ASSAULT_ON_WOMEN_WITH_INTENT_TO_OUTRAGE_HER_MODESTY', 0) + 
                               row.get('INSULT_TO_MODESTY_OF_WOMEN', 0) + row.get('CRUELTY_BY_HUSBAND_OR_HIS_RELATIVES', 0))
            
            # Property Crimes
            property_total = int(row.get('ROBBERY', 0) + row.get('BURGLARY', 0) + row.get('THEFT', 0) + row.get('DACOITY', 0))
            
            # Fraud Crimes
            fraud_total = int(row.get('CHEATING', 0) + row.get('CRIMINAL_BREACH_OF_TRUST', 0) + row.get('COUNTERFIETING', 0))

            insights["violent"].append({"name": year, "value": violent_total})
            insights["sexual"].append({"name": year, "value": sexual_total})
            insights["property"].append({"name": year, "value": property_total})
            insights["fraud"].append({"name": year, "value": fraud_total})

        return jsonify(insights), 200

    except Exception as e:
        print(f"Error loading insights: {e}")
        return jsonify({"error": "Failed to load insights data"}), 500

# ==========================================
# CHATBOT API ROUTE (RAG INTEGRATION)
# ==========================================
@app.route('/api/chat', methods=['POST', 'OPTIONS'])
def chat():
    if request.method == 'OPTIONS':
        return jsonify({}), 200
        
    try:
        user_message = request.json.get("message")
        
        if not user_message:
            return jsonify({"error": "Message is required"}), 400
            
        if faiss_index is None:
            return jsonify({"reply": "System Error: Vector Database is offline."}), 500

        # Retrieve the most relevant chunks from the database
        retrieved_context = get_relevant_context(user_message, top_k=4)

        # Construct the final prompt with the injected context
        prompt = f"""
        You are 'SafeTravel AI', a helpful assistant for a tourist safety app.
        Answer the user's question based strictly on the Context provided below. 
        If the answer is not contained in the Context, politely say "I cannot find that specific information in the NCRB data."
        
        CONTEXT FROM NCRB DATABASE:
        {retrieved_context}
        
        USER QUESTION:
        {user_message}
        """
        
        # Ask Gemini to generate the answer based ON THE CONTEXT
        response = chat_model.generate_content(prompt)
        
        return jsonify({"reply": response.text}), 200

    except Exception as e:
        print(f"Chatbot Error: {e}")
        return jsonify({"reply": "I'm having trouble connecting to my database right now. Please try again later!"}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)