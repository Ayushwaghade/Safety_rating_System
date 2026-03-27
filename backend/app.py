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
from sentence_transformers import SentenceTransformer

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Explicitly allow CORS and Preflight (OPTIONS) requests
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

# ==========================================
# MONGODB SETUP
# ==========================================
MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017/tourist_safety")
client = MongoClient(MONGO_URI)
db = client.tourist_safety
users_collection = db.users
checks_collection = db.safety_checks
station_reports_collection = db.station_reports # For Employee Data
blocked_emails_collection = db.blocked_emails   # For Admin Blacklist

SECRET_KEY = os.environ.get("JWT_SECRET", "super-secret-key")

# ==========================================
# RAG CHATBOT SETUP (FAISS + GEMINI)
# ==========================================
genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))
chat_model = genai.GenerativeModel(model_name="gemini-2.5-flash")

DB_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'db')
INDEX_PATH = os.path.join(DB_DIR, 'ncrb_index.faiss')
CHUNKS_PATH = os.path.join(DB_DIR, 'ncrb_chunks.pkl')

try:
    print("Loading RAG Vector Database...")
    faiss_index = faiss.read_index(INDEX_PATH)
    with open(CHUNKS_PATH, 'rb') as f:
        document_chunks = pickle.load(f)
    print("Vector DB loaded successfully!")
    
    print("Loading local embedding model (all-MiniLM-L6-v2)...")
    embedder = SentenceTransformer('all-MiniLM-L6-v2')
    print("Chatbot is ready!")
except Exception as e:
    print(f"Warning: Could not load Vector DB or Embedder. Run build_vector_db.py first! Error: {e}")
    faiss_index = None
    document_chunks = []
    embedder = None

def get_relevant_context(query, top_k=5):
    if faiss_index is None or embedder is None:
        return ""
    query_vector = embedder.encode([query]).astype('float32')
    distances, indices = faiss_index.search(query_vector, top_k)
    relevant_chunks = [document_chunks[i] for i in indices[0] if i < len(document_chunks)]
    return "\n\n...\n\n".join(relevant_chunks)

# ==========================================
# AUTHENTICATION MIDDLEWARES
# ==========================================
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if request.method == 'OPTIONS':
            return jsonify({}), 200
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Token is missing!'}), 401
        try:
            token = token.split(" ")[1] 
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            current_user = users_collection.find_one({"_id": ObjectId(data["user_id"])})
        except Exception as e:
            return jsonify({'error': 'Token is invalid or expired!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

def employee_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if request.method == 'OPTIONS':
            return jsonify({}), 200
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Token is missing!'}), 401
        try:
            token = token.split(" ")[1]
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            current_user = users_collection.find_one({"_id": ObjectId(data["user_id"])})
            
            if not current_user or current_user.get("role") not in ["employee", "admin"]:
                return jsonify({'error': 'Employee privileges required!'}), 403
                
        except Exception as e:
            return jsonify({'error': 'Token is invalid or expired!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if request.method == 'OPTIONS':
            return jsonify({}), 200
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Token is missing!'}), 401
        try:
            token = token.split(" ")[1]
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            current_user = users_collection.find_one({"_id": ObjectId(data["user_id"])})
            
            if not current_user or current_user.get("role") != "admin":
                return jsonify({'error': 'Admin privileges required!'}), 403
                
        except Exception as e:
            return jsonify({'error': 'Token is invalid or expired!'}), 401
            
        return f(current_user, *args, **kwargs)
    return decorated

def standard_user_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if request.method == 'OPTIONS':
            return jsonify({}), 200
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({'error': 'Token is missing!'}), 401
        try:
            token = token.split(" ")[1]
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            current_user = users_collection.find_one({"_id": ObjectId(data["user_id"])})
            
            # Reject if the user is an admin or an employee
            if not current_user or current_user.get("role") != "user":
                return jsonify({'error': 'Strictly standard user privileges required!'}), 403
                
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
    state = data.get('state')       # <-- NEW
    district = data.get('district') # <-- NEW

    if blocked_emails_collection.find_one({"email": email}):
        return jsonify({"error": "Registration restricted for this email address. Contact support."}), 403

    if users_collection.find_one({"email": email}):
        return jsonify({"error": "Email already exists"}), 400

    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
    
    users_collection.insert_one({
        "name": name,
        "email": email,
        "password": hashed_password,
        "role": "user",
        "state": state,       # <-- NEW
        "district": district, # <-- NEW
        "created_at": datetime.datetime.utcnow()
    })

    return jsonify({"message": "User registered successfully!"}), 201


@app.route('/api/login', methods=['POST', 'OPTIONS'])
def login():
    if request.method == 'OPTIONS':
        return jsonify({}), 200
        
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = users_collection.find_one({"email": email})
    
    if user and blocked_emails_collection.find_one({"email": email}):
        return jsonify({"error": "This account has been suspended."}), 403
    
    if user and bcrypt.checkpw(password.encode('utf-8'), user['password']):
        role = user.get("role", "user")
        token = jwt.encode({
            'user_id': str(user['_id']),
            'role': role,
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
        }, SECRET_KEY, algorithm="HS256")
        
        return jsonify({
            "token": token, 
            "name": user['name'],
            "email": user['email'],
            "role": role,
            "state": user.get('state', ''),
            "district": user.get('district', '')
        }), 200

    return jsonify({"error": "Invalid email or password"}), 401

# ==========================================
# ADMIN ROUTES
# ==========================================
@app.route('/api/admin/users', methods=['GET', 'POST', 'OPTIONS'])
@admin_required
def manage_users(current_admin):
    if request.method == 'OPTIONS': return jsonify({}), 200
    
    if request.method == 'GET':
        users = list(users_collection.find({"role": "user"}, {"password": 0}))
        for u in users: u['_id'] = str(u['_id'])
        return jsonify(users), 200

    if request.method == 'POST':
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        name = data.get('name')

        if users_collection.find_one({"email": email}):
            return jsonify({"error": "Email already exists"}), 400

        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        users_collection.insert_one({
            "name": name,
            "email": email,
            "password": hashed_password,
            "role": "user",
            "created_at": datetime.datetime.utcnow()
        })
        return jsonify({"message": "User created successfully!"}), 201

@app.route('/api/admin/users/<user_id>', methods=['PUT', 'DELETE', 'OPTIONS'])
@admin_required
def modify_user(current_admin, user_id):
    if request.method == 'OPTIONS': return jsonify({}), 200
    
    if request.method == 'PUT':
        data = request.get_json()
        update_fields = {}
        if 'name' in data: update_fields['name'] = data['name']
        if 'email' in data: update_fields['email'] = data['email']
        
        if 'password' in data and data['password']:
            update_fields['password'] = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())

        result = users_collection.update_one({"_id": ObjectId(user_id), "role": "user"}, {"$set": update_fields})
        if result.matched_count: return jsonify({"message": "User updated successfully!"}), 200
        return jsonify({"error": "User not found."}), 404

    if request.method == 'DELETE':
        result = users_collection.delete_one({"_id": ObjectId(user_id), "role": "user"})
        if result.deleted_count: return jsonify({"message": "User deleted successfully!"}), 200
        return jsonify({"error": "User not found."}), 404

@app.route('/api/admin/blocked-emails', methods=['GET', 'POST', 'OPTIONS'])
@admin_required
def manage_blocked_emails(current_admin):
    if request.method == 'OPTIONS': return jsonify({}), 200

    if request.method == 'GET':
        blocks = list(blocked_emails_collection.find({}))
        for b in blocks: b['_id'] = str(b['_id'])
        return jsonify(blocks), 200

    if request.method == 'POST':
        email = request.json.get('email')
        if not email: return jsonify({"error": "Email is required"}), 400
        
        if not blocked_emails_collection.find_one({"email": email}):
            blocked_emails_collection.insert_one({
                "email": email,
                "blocked_at": datetime.datetime.utcnow(),
                "blocked_by": current_admin['email']
            })
        return jsonify({"message": "Email blocked successfully!"}), 201

@app.route('/api/admin/blocked-emails/<email>', methods=['DELETE', 'OPTIONS'])
@admin_required
def unblock_email(current_admin, email):
    if request.method == 'OPTIONS': return jsonify({}), 200
    
    result = blocked_emails_collection.delete_one({"email": email})
    if result.deleted_count: return jsonify({"message": "Email unblocked successfully!"}), 200
    return jsonify({"error": "Email not found in blocklist."}), 404

@app.route('/api/admin/employees', methods=['GET', 'POST', 'OPTIONS'])
@admin_required
def manage_employees(current_admin):
    if request.method == 'OPTIONS': return jsonify({}), 200
        
    if request.method == 'GET':
        employees = list(users_collection.find({"role": "employee"}, {"password": 0}))
        for emp in employees: emp['_id'] = str(emp['_id'])
        return jsonify(employees), 200

    if request.method == 'POST':
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        name = data.get('name')

        if users_collection.find_one({"email": email}):
            return jsonify({"error": "Email already exists"}), 400

        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        users_collection.insert_one({
            "name": name,
            "email": email,
            "password": hashed_password,
            "role": "employee",
            "created_at": datetime.datetime.utcnow()
        })
        return jsonify({"message": "Employee created successfully!"}), 201

@app.route('/api/admin/employees/<emp_id>', methods=['PUT', 'DELETE', 'OPTIONS'])
@admin_required
def modify_employee(current_admin, emp_id):
    if request.method == 'OPTIONS': return jsonify({}), 200
        
    if request.method == 'PUT':
        data = request.get_json()
        update_fields = {}
        if 'name' in data: update_fields['name'] = data['name']
        if 'email' in data: update_fields['email'] = data['email']
        
        if 'password' in data and data['password']:
            update_fields['password'] = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())

        result = users_collection.update_one({"_id": ObjectId(emp_id), "role": "employee"}, {"$set": update_fields})
        if result.matched_count: return jsonify({"message": "Employee updated successfully!"}), 200
        return jsonify({"error": "Employee not found."}), 404

    if request.method == 'DELETE':
        result = users_collection.delete_one({"_id": ObjectId(emp_id), "role": "employee"})
        if result.deleted_count: return jsonify({"message": "Employee deleted successfully!"}), 200
        return jsonify({"error": "Employee not found."}), 404

@app.route('/api/admin/feedbacks', methods=['GET', 'OPTIONS'])
@admin_required
def get_all_feedbacks(current_admin):
    if request.method == 'OPTIONS': return jsonify({}), 200
        
    feedbacks = list(checks_collection.find({"feedback_status": "submitted"}).sort("feedback_data.submitted_at", -1))
    for fb in feedbacks:
        fb['_id'] = str(fb['_id'])
        fb['user_id'] = str(fb['user_id'])
    return jsonify(feedbacks), 200

# NEW: Admin Routes to Review Station Reports
@app.route('/api/admin/station-reports', methods=['GET', 'OPTIONS'])
@admin_required
def get_all_station_reports(current_admin):
    if request.method == 'OPTIONS': return jsonify({}), 200
    
    # Sort by newest first
    reports = list(station_reports_collection.find({}).sort("submitted_at", -1))
    for r in reports:
        r['_id'] = str(r['_id'])
        r['employee_id'] = str(r['employee_id'])
    return jsonify(reports), 200

@app.route('/api/admin/station-reports/<report_id>', methods=['PUT', 'OPTIONS'])
@admin_required
def update_station_report_status(current_admin, report_id):
    if request.method == 'OPTIONS': return jsonify({}), 200
    data = request.get_json()
    new_status = data.get('status') # 'approved' or 'rejected'
    
    result = station_reports_collection.update_one(
        {"_id": ObjectId(report_id)},
        {"$set": {"status": new_status}}
    )
    if result.matched_count:
        return jsonify({"message": f"Report marked as {new_status}!"}), 200
    return jsonify({"error": "Report not found."}), 404

# ==========================================
# EMPLOYEE (FIELD AGENT) ROUTES
# ==========================================
@app.route('/api/employee/reports', methods=['GET', 'POST', 'OPTIONS'])
@employee_required
def manage_reports(current_employee):
    if request.method == 'OPTIONS': return jsonify({}), 200

    if request.method == 'GET':
        reports = list(station_reports_collection.find({"employee_id": current_employee['_id']}).sort("visit_date", -1))
        for r in reports:
            r['_id'] = str(r['_id'])
            r['employee_id'] = str(r['employee_id'])
        return jsonify(reports), 200

    if request.method == 'POST':
        data = request.get_json()
        
        report_data = {
            "employee_id": current_employee['_id'],
            "employee_name": current_employee['name'],
            "station_name": data.get('station_name'),
            "district": data.get('district'),
            "state": data.get('state'),
            "visit_date": data.get('visit_date'),
            "stats": {
                "violent_crimes": data.get('violent_crimes', 0),
                "property_crimes": data.get('property_crimes', 0),
                "sexual_crimes": data.get('sexual_crimes', 0),
                "fraud_crimes": data.get('fraud_crimes', 0)
            },
            "notes": data.get('notes', ''),
            "status": "pending_review",
            "submitted_at": datetime.datetime.utcnow()
        }
        
        station_reports_collection.insert_one(report_data)
        return jsonify({"message": "Station report submitted successfully!"}), 201

# ==========================================
# CORE SAFETY ROUTES
# ==========================================
@app.route('/api/locations', methods=['GET', 'OPTIONS'])
def locations():
    if request.method == 'OPTIONS': return jsonify({}), 200
    return jsonify(get_all_locations()), 200

@app.route('/api/predict-safety', methods=['POST', 'OPTIONS'])
@token_required 
def predict_safety(current_user):
    try:
        data = request.get_json()
        state = data.get("state")
        district = data.get("district")
        address = data.get("address", "General Area")
        travel_time = data.get("time", "Not specified")
        travel_date = data.get("date") 
        group_info = data.get("group_info", {})
        
        result, status_code = get_safety_prediction(state, district, address, travel_time, group_info)
        
        if status_code == 200:
            checks_collection.insert_one({
                "user_id": current_user['_id'],
                "state": state,
                "district": district,
                "address": address,
                "travel_date": travel_date,
                "travel_time": travel_time,
                "group_info": group_info,
                "prediction": result,
                "feedback_status": "pending", 
                "feedback_data": None,
                "created_at": datetime.datetime.utcnow()
            })
            
        return jsonify(result), status_code
    except Exception as e:
        return jsonify({"error": f"An error occurred: {str(e)}"}), 500

@app.route('/api/nearest-police', methods=['POST', 'OPTIONS'])
def nearest_police():
    if request.method == 'OPTIONS': return jsonify({}), 200
    try:
        location = request.json.get("location")
        if not location: return jsonify({"error": "Location is required"}), 400

        prompt = f"""
        You are a travel safety assistant. Find the 3 most relevant or nearest actual police stations to this specific location in India: {location}.
        Return ONLY a raw JSON array. Do not include markdown formatting, backticks, or intro text.
        Format exactly like this:
        [
          {{"name": "Station Name", "address": "Approximate Address", "distance": "e.g., 2.5 km", "phone": "100"}}
        ]
        """
        response = chat_model.generate_content(prompt)
        import json
        cleaned_response = response.text.replace('```json', '').replace('```', '').strip()
        stations = json.loads(cleaned_response)
        return jsonify(stations), 200
    except Exception as e:
        print(f"Error fetching police stations: {e}")
        return jsonify([]), 500

# ==========================================
# USER FEEDBACK ROUTES
# ==========================================
@app.route('/api/pending-feedback', methods=['GET', 'OPTIONS'])
@token_required
def get_pending_feedback(current_user):
    today = datetime.datetime.now().strftime('%Y-%m-%d')    
    pending_checks = checks_collection.find({
        "user_id": current_user['_id'],
        "feedback_status": "pending",
        "travel_date": {"$lte": today} 
    })
    
    results = []
    for check in pending_checks:
        check['_id'] = str(check['_id']) 
        check['user_id'] = str(check['user_id'])
        results.append(check)
        
    return jsonify(results), 200

@app.route('/api/submit-feedback', methods=['POST', 'OPTIONS'])
@token_required
def submit_feedback(current_user):
    data = request.get_json()
    check_id = data.get("check_id")
    feedback_text = data.get("feedback_text")
    actual_safety_rating = data.get("actual_rating") 
    accuracy_rating = data.get("accuracy_rating") 
    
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
# INSIGHTS ROUTE (PERSONALIZED)
# ==========================================
@app.route('/api/insights', methods=['GET', 'OPTIONS'])
@standard_user_required # <-- Ensure only standard users hit this
def get_insights(current_user):
    if request.method == 'OPTIONS': return jsonify({}), 200
    try:
        ipc_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'ipc_final_with_population.csv')
        df = pd.read_csv(ipc_path)
        
        # 1. Grab user's registered location
        user_state = current_user.get("state", "").upper()
        user_district = current_user.get("district", "").upper()

        # 2. Filter the dataframe to ONLY show their district!
        if user_state and user_district:
            df = df[(df['STATE'] == user_state) & (df['DISTRICT'] == user_district)]
            
        if df.empty:
            return jsonify({"error": "No crime data found for your registered district."}), 404

        # 3. Aggregate only the filtered data
        yearly_data = df.groupby('YEAR').sum(numeric_only=True).reset_index()

        insights = {"violent": [], "sexual": [], "property": [], "fraud": []}

        for index, row in yearly_data.iterrows():
            year = str(int(row['YEAR']))
            violent_total = int(row.get('MURDER', 0) + row.get('ATTEMPT_TO_MURDER', 0) + row.get('RIOTS', 0) + row.get('HURT/GREVIOUS_HURT', 0) + row.get('KIDNAPPING_AND_ABDUCTION', 0))
            sexual_total = int(row.get('RAPE', 0) + row.get('ASSAULT_ON_WOMEN_WITH_INTENT_TO_OUTRAGE_HER_MODESTY', 0) + row.get('INSULT_TO_MODESTY_OF_WOMEN', 0) + row.get('CRUELTY_BY_HUSBAND_OR_HIS_RELATIVES', 0))
            property_total = int(row.get('ROBBERY', 0) + row.get('BURGLARY', 0) + row.get('THEFT', 0) + row.get('DACOITY', 0))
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
    if request.method == 'OPTIONS': return jsonify({}), 200
    try:
        user_message = request.json.get("message")
        if not user_message: return jsonify({"error": "Message is required"}), 400
            
        if faiss_index is None:
            return jsonify({"reply": "System Error: Vector Database is offline."}), 500

        retrieved_context = get_relevant_context(user_message, top_k=4)

        prompt = f"""
        You are 'SafeTravel AI', a helpful assistant for a tourist safety app.
        Answer the user's question based strictly on the Context provided below. 
        If the answer is not contained in the Context, politely say "I cannot find that specific information in the NCRB data."
        
        CONTEXT FROM NCRB DATABASE:
        {retrieved_context}
        
        USER QUESTION:
        {user_message}
        """
        response = chat_model.generate_content(prompt)
        return jsonify({"reply": response.text}), 200
    except Exception as e:
        print(f"Chatbot Error: {e}")
        return jsonify({"reply": "I'm having trouble connecting to my database right now. Please try again later!"}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)