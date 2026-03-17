import requests
import os
from dotenv import load_dotenv

load_dotenv()

ADZUNA_APP_ID = os.getenv("ADZUNA_APP_ID", "")
ADZUNA_API_KEY = os.getenv("ADZUNA_API_KEY", "")
GNEWS_API_KEY = os.getenv("GNEWS_API_KEY", "")

STATIC_JOBS = [
    {
        "id": "static_1",
        "title": "Software Engineering Intern",
        "company": "Tech Innovators",
        "location": "Remote",
        "description": "Looking for a student to help build scalable web apps using React and Python.",
        "url": "https://example.com/jobs/1",
        "source": "static"
    },
    {
        "id": "static_2",
        "title": "Data Science Apprentice",
        "company": "AI Startups Inc",
        "location": "New York, NY",
        "description": "Join our AI team to clean data and build basic machine learning models using Python and Pandas.",
        "url": "https://example.com/jobs/2",
        "source": "static"
    }
]

def fetch_adzuna_jobs(query="software intern", country="us"):
    if not ADZUNA_APP_ID or not ADZUNA_API_KEY:
        # Fallback to static
        return STATIC_JOBS

    url = f"https://api.adzuna.com/v1/api/jobs/{country}/search/1"
    params = {
        "app_id": ADZUNA_APP_ID,
        "app_key": ADZUNA_API_KEY,
        "results_per_page": 10,
        "what": query,
        "content-type": "application/json"
    }

    try:
        response = requests.get(url, params=params, timeout=5)
        response.raise_for_status()
        data = response.json()
        
        jobs = []
        for job in data.get("results", []):
            jobs.append({
                "id": str(job.get("id")),
                "title": job.get("title"),
                "company": job.get("company", {}).get("display_name", "Unknown"),
                "location": job.get("location", {}).get("display_name", "Unknown"),
                "description": job.get("description", ""),
            })
            
        if not jobs:
            return STATIC_JOBS
            
        return jobs
    except Exception as e:
        print(f"Error fetching Adzuna jobs: {e}")
        return STATIC_JOBS

def fetch_gnews(topic="technology", lang="en"):
    if not GNEWS_API_KEY:
        return [
            {"title": "AI is taking over the tech world", "url": "#"},
            {"title": "React 19 announced with cool new features", "url": "#"}
        ]
        
    url = f"https://gnews.io/api/v4/search?q={topic}&lang={lang}&apikey={GNEWS_API_KEY}"
    try:
        response = requests.get(url, timeout=5)
        response.raise_for_status()
        data = response.json()
        
        articles = []
        for item in data.get("articles", [])[:5]:
            articles.append({
                "title": item.get("title"),
                "url": item.get("url"),
                "source": item.get("source", {}).get("name", "GNews")
            })
        return articles
    except Exception as e:
        print(f"Error fetching GNews: {e}")
        return [
            {"title": "Fallback: AI taking over tech world", "url": "#"},
            {"title": "Fallback: New tools for web devs", "url": "#"}
        ]
