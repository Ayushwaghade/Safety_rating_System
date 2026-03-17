import pandas as pd
import joblib
import os
import json
import requests

# Define paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, 'data', 'district_safety_clusters_final.csv')
MODEL_PATH = os.path.join(BASE_DIR, 'models', 'kmeans_model.pkl')

# Get API Key from environment
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")

# Load ML artifacts safely
try:
    district_df = pd.read_csv(DATA_PATH)
    district_df['STATE'] = district_df['STATE'].str.upper().str.strip()
    district_df['DISTRICT'] = district_df['DISTRICT'].str.upper().str.strip()
    
    kmeans = joblib.load(MODEL_PATH)
except Exception as e:
    print(f"Error loading model or data: {e}")
    district_df = None
    kmeans = None

def get_fallback_penalty(group_info):
    """Fallback manual penalty calculation if Gemini API fails."""
    females = group_info.get("females", 0)
    children = group_info.get("children", 0)
    night_travel = group_info.get("night", False)
    return (females * 2) + (children * 3) + (5 if night_travel else 0)

def generate_fallback_advice(safety_level, night_travel):
    """Fallback advice in case the Gemini API fails."""
    if safety_level in ["VERY_RISKY", "RISKY"]:
        return "High risk area. Exercise extreme caution."
    return "Standard travel precautions apply."

def get_safety_prediction(state, district, address, travel_time, group_info):
    """Main prediction logic: ML base score -> Gemini Penalty -> Final Score."""
    if district_df is None or kmeans is None:
        return {"error": "Server is missing required model or data files."}, 500

    if not GEMINI_API_KEY:
        return {"error": "GEMINI_API_KEY is not set in the environment variables."}, 500

    state_clean = state.upper().strip()
    district_clean = district.upper().strip()

    # --- 1. EXTRACT DATA FROM DATASET ---
    row = district_df[
        (district_df["STATE"] == state_clean) & 
        (district_df["DISTRICT"] == district_clean)
    ]

    if row.empty:
        return {"error": f"District '{district}' in state '{state}' not found in the database."}, 404

    row = row.iloc[0]

    violent_idx = row["VIOLENT_INDEX"]
    sexual_idx = row["SEXUAL_INDEX"]
    property_idx = row["PROPERTY_INDEX"]
    fraud_idx = row["FRAUD_INDEX"]
    label = row["SAFETY_LEVEL"]

    # Base score mapping
    base_score_map = {
        "VERY_SAFE": 90,
        "SAFE": 80,
        "MODERATE": 65,
        "RISKY": 45,
        "VERY_RISKY": 25
    }
    base_score = base_score_map.get(label, 50)

    # --- 2. ASK GEMINI TO CALCULATE PENALTY & ADVICE ---
    males = group_info.get("males", 0)
    females = group_info.get("females", 0)
    children = group_info.get("children", 0)
    
    prompt = f"""
    You are an expert AI Travel Safety Risk Assessor. 
    A tourist group is traveling to the following specific location:
    State: {state_clean}
    District: {district_clean}
    Specific Address/Area: {address}
    Time of Travel: {travel_time}
    Group Composition: {males} males, {females} females, {children} children.
    
    Historical Crime Data for the District (on a scale of 0.0 to 1.0, where 1.0 is highest risk):
    - Violent Crime Index: {violent_idx:.3f}
    - Sexual Crime Index: {sexual_idx:.3f}
    - Property Crime Index: {property_idx:.3f}
    - Fraud Crime Index: {fraud_idx:.3f}
    
    The base safety score for this district is {base_score}/100.
    
    Your Task:
    1. Analyze the context. Consider the vulnerability of the group (e.g., solo females, children) combined with the specific time of day and the specific address.
    2. Determine a 'penalty_score' (an integer from 0 to 40) to deduct from the base score. 
       - High penalty (20-40): Late night travel in isolated areas, or highly vulnerable groups in high-crime zones.
       - Moderate penalty (10-19): Standard precautions needed for the demographic.
       - Low/Zero penalty (0-9): Safe time, safe area, or large groups offering safety in numbers.
    3. Provide personalized safety advice based on the highest crime indices and group makeup.
    4. List specific risk factors.
    
    Return ONLY a valid JSON object matching this exact schema:
    {{
        "penalty_score": 15,
        "advice": "A 2 to 3 sentence personalized overall safety recommendation.",
        "reasons": [
            "Specific risk factor 1 based on group or location",
            "Specific risk factor 2 based on time or crime data"
        ]
    }}
    """

    # Default fallback values
    ai_penalty = get_fallback_penalty(group_info)
    advice = generate_fallback_advice(label, group_info.get("night", False))
    reasons = ["Network error or timeout. Showing base district statistics."]

    try:
        # Construct the REST API request
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"
        headers = {"Content-Type": "application/json"}
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.4,
                "responseMimeType": "application/json"
            }
        }

        # Make the POST request
        response = requests.post(url, headers=headers, json=payload, timeout=10)
        response.raise_for_status() 
        
        response_data = response.json()
        raw_text = response_data["candidates"][0]["content"]["parts"][0]["text"].strip()
        
        # Strip Markdown formatting if Gemini included it
        if raw_text.startswith("```json"):
            raw_text = raw_text[7:] 
        elif raw_text.startswith("```"):
            raw_text = raw_text[3:] 
        if raw_text.endswith("```"):
            raw_text = raw_text[:-3] 
            
        raw_text = raw_text.strip()
        
        # Parse the JSON from Gemini
        ai_data = json.loads(raw_text)
        
        # Override fallbacks with AI generated data
        ai_penalty = int(ai_data.get("penalty_score", ai_penalty))
        advice = ai_data.get("advice", advice)
        reasons = ai_data.get("reasons", ["Contextual data generated successfully."])
        
    except Exception as e:
        print(f"Gemini API or Parsing Error: {e}")
        if 'raw_text' in locals():
            print(f"Raw Output was: {raw_text}")

    # --- 3. CALCULATE FINAL SCORE & RETURN ---
    
    # Ensure penalty isn't negative, and cap it reasonably
    ai_penalty = max(0, min(ai_penalty, 50)) 
    
    # Calculate final score based on AI's penalty assessment
    final_score = max(0, base_score - ai_penalty)

    # Dynamic adjustment of the safety label based on the NEW final score
    final_label = label
    if final_score < 35:
        final_label = "VERY_RISKY"
    elif final_score < 50:
        final_label = "RISKY"
    elif final_score < 65:
        final_label = "MODERATE"
    elif final_score < 80 and label == "VERY_SAFE":
        final_label = "SAFE"

    return {
        "state": state_clean,
        "district": district_clean,
        "safety_level": final_label, # Updated label reflecting AI penalty
        "base_score": base_score,
        "penalty": ai_penalty,       # AI generated penalty!
        "final_score": final_score,
        "advice": advice,
        "reasons": reasons
    }, 200

def get_all_locations():
    """Extracts unique states and districts directly from the dataset."""
    if district_df is None:
        return {}
    
    locations = {}
    grouped = district_df.groupby("STATE")["DISTRICT"].unique()
    
    for state, districts in grouped.items():
        locations[state] = sorted(districts.tolist())
        
    return locations