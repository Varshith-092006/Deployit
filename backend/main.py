from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json

from routers import users, resume, opportunities, matches
from services.external_apis import fetch_adzuna_jobs, fetch_gnews

app = FastAPI(title="AI Student Networking & Opportunity Matcher")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(resume.router)
app.include_router(opportunities.router)
app.include_router(matches.router)

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception:
                pass

manager = ConnectionManager()

@app.websocket("/ws/updates")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

async def background_update_task():
    while True:
        try:
            # Fetch some real-time data quickly
            news = fetch_gnews()
            jobs = fetch_adzuna_jobs()
            
            # Pick the top news and job to broadcast as an alert
            alert = {
                "type": "update",
                "news": news[:2] if news else [],
                "jobs": jobs[:2] if jobs else [],
                "message": "New opportunities and tech news updated!"
            }
            await manager.broadcast(json.dumps(alert))
        except Exception as e:
            print(f"Background task error: {e}")
        
        # Wait 60 seconds before next fetch
        await asyncio.sleep(60)

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(background_update_task())

@app.get("/")
def read_root():
    return {"message": "Welcome to AI Student Networking API"}
