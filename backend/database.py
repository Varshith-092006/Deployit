from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

# We use motor (async mongo driver) to work nicely with FastAPI
# For simplicity with pymongo as requested, we can use standard pymongo, 
# but AsyncIOMotorClient is the standard for FastAPI. Since the prompt mentioned "MongoDB (pymongo)", 
# we'll stick to synchronous pymongo or motor. Let's use standard pymongo for data ops if requested, 
# but motor for async endpoints is better. The prompt just said "pymongo". 
# Let's use `pymongo` explicitly for the synchronous client, but we will use it in async routes via standard threading 
# or just motor. I'll use standard `pymongo` as requested by user.

from pymongo import MongoClient

client = MongoClient(MONGO_URI)
db = client["student_opportunities_db"]

def get_db():
    return db
