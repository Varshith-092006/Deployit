# AI Student Networking & Opportunity Matcher

A hackathon-ready full-stack application that matches students with opportunities using AI.

## Features
- AI-based resume parsing and analysis (Gemini API)
- Semantic opportunity matching (Sentence Transformers)
- Real-time job and news alerts (WebSockets, Adzuna, GNews)
- Modern, premium React frontend with Tailwind CSS
- Robust FastAPI backend with MongoDB

## Setup Instructions

### Prerequisites
1. Create a **MongoDB Atlas** cluster online and get your connection string (`mongodb+srv://...`).
2. Ensure you have Python 3.9+ and Node.js installed.

### 1. Backend Setup
1. Open a terminal in the `backend/` directory.
2. (Optional but recommended) The virtual environment is already created. Activate it:
   - Windows: `venv\Scripts\activate`
   - Mac/Linux: `source venv/bin/activate`
3. Install dependencies: `pip install -r requirements.txt` (Already done by AI if you used the agent)
4. Rename `.env.example` to `.env` and fill in your API keys:
   - `GEMINI_API_KEY`
   - `ADZUNA_APP_ID`
   - `ADZUNA_API_KEY`
   - `GNEWS_API_KEY`
   - `MONGO_URI` (Your MongoDB Atlas connection string. Make sure to replace `<username>` and `<password>`!)
   *(Note: The app has static fallback data if Adzuna/GNews keys are missing, and fallback dummy responses if Gemini is missing)*

### 2. Frontend Setup
1. Open a terminal in the `frontend/` directory.
2. Run `npm install` (if not done already).

### 3. Running the Application
You can use the provided `start.bat` script on Windows to launch both servers simultaneously:
```cmd
start.bat
```

Alternatively, run them separately:
- **Backend:** `cd backend` -> `venv\Scripts\activate` -> `uvicorn main:app --reload` (Runs on http://localhost:8000)
- **Frontend:** `cd frontend` -> `npm run dev` (Runs on http://localhost:5173)

### How to test
1. Go to the frontend URL (usually `http://localhost:5173`).
2. Sign up for a new account.
3. Go to the **Resume** page and upload a sample PDF resume. Wait for the Gemini AI analysis.
4. Go to the **Matches** page to see your AI-ranked semantic matches!
5. View the dashboard to see WebSockets streaming real-time news and jobs.
