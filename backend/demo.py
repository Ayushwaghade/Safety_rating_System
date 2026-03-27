from pymongo import MongoClient
import bcrypt
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017/tourist_safety")
client = MongoClient(MONGO_URI)
db = client.tourist_safety

print("=== Create System Admin ===")
name = "Ayush"
email ="admin@gmail.com"
password = "Ayush@1234"

# Check if email exists
if db.users.find_one({"email": email}):
    print("Error: A user with this email already exists!")
else:
    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
    db.users.insert_one({
        "name": name,
        "email": email,
        "password": hashed_password,
        "role": "admin", # The crucial role tag!
    })
    print(f"Success! Admin account {email} created.")