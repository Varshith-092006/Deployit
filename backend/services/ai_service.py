import os
import json
from google import genai
from sentence_transformers import SentenceTransformer, util
from dotenv import load_dotenv

load_dotenv()

# Setup Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    client = genai.Client(api_key=GEMINI_API_KEY)
else:
    client = None
    
# Setup Sentence Transformer (loads model to memory)
try:
    print("Loading SentenceTransformer model...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("Model loaded successfully.")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

def analyze_resume_with_gemini(resume_text: str) -> dict:
    if not client:
        return {
            "strengths": ["Basic Python Experience", "Fallback data"],
            "weaknesses": ["Needs more projects", "Fallback data"],
            "missing_skills": ["React", "FastAPI", "Fallback data"],
            "suggestions": ["Build more hackathon projects", "Fallback data"]
        }
        
    prompt = f"""
    Analyze this resume and provide:
    1. Strengths
    2. Weaknesses
    3. Missing skills (specifically for modern tech roles)
    4. Suggestions to improve for tech roles

    Respond ONLY with a valid JSON document in this exact format, with no markdown formatting around it:
    {{
        "strengths": ["list", "of", "strengths"],
        "weaknesses": ["list", "of", "weaknesses"],
        "missing_skills": ["list", "of", "missing", "skills"],
        "suggestions": ["list", "of", "suggestions"]
    }}

    Resume Text:
    {resume_text}
    """
    
    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
        )
        
        # Strip potential markdown formatting from gemini response block
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
            
        return json.loads(text.strip())
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        return {
            "strengths": ["Error fetching from Gemini", str(e)],
            "weaknesses": [],
            "missing_skills": [],
            "suggestions": []
        }

def calculate_match_scores(profile_text: str, opportunities: list) -> list:
    if not model or not profile_text or not opportunities:
        # Fallback dummy scores
        for idx, opp in enumerate(opportunities):
            opp["match_score"] = 0.8 - (idx * 0.1)
        return opportunities

    # Create profile embedding
    profile_embedding = model.encode(profile_text)
    
    # Create opportunity embeddings
    opp_texts = [f"{o['title']} {o['description']} {o.get('company','')}" for o in opportunities]
    opp_embeddings = model.encode(opp_texts)
    
    # Calculate similarities
    cos_scores = util.cos_sim(profile_embedding, opp_embeddings)[0]
    
    scored_opportunities = []
    for i, opp in enumerate(opportunities):
        opp_copy = opp.copy()
        opp_copy["match_score"] = round(float(cos_scores[i].item()), 2)
        scored_opportunities.append(opp_copy)
        
    # Sort by score descending
    scored_opportunities.sort(key=lambda x: x["match_score"], reverse=True)
    return scored_opportunities


def explain_match(profile_data: dict, opportunity_data: dict) -> dict:
    if not client:
        return {
            "explanation": "This looks like a good match based on semantic similarity! (Fallback)",
            "missing_skills": ["Skill A", "Skill B"]
        }

    prompt = f"""
    You are an AI career coach. Given a student's profile and a job opportunity, explain WHY this is a good match and what skills the student is missing for this role.

    Student Profile:
    {json.dumps(profile_data, indent=2)}

    Job Opportunity:
    {json.dumps(opportunity_data, indent=2)}

    Respond ONLY with a valid JSON document in this exact format:
    {{
        "explanation": "A 2-3 sentence explanation of why this matches the student's background.",
        "missing_skills": ["list", "of", "skills", "required", "but", "missing"]
    }}
    """
    
    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
        )
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        return json.loads(text.strip())
    except Exception as e:
        print(f"Error explaining match: {e}")
        return {
            "explanation": "Error analyzing match constraints.",
            "missing_skills": []
        }
