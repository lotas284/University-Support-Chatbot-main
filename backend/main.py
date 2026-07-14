import json
import logging
import os
from datetime import datetime

import httpx

from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from starlette.responses import StreamingResponse

from auth import authenticate_user, get_user_from_token, logout_user, register_user
from chat_store import save_chat, get_user_chats, get_chat, delete_chat, get_conversation_context
from config import APP_HOST, APP_PORT, LOG_FILE, get_system_prompt, set_system_prompt
from llm_client import ask_llm_stream

# ── Logging setup ──────────────────────────────────────────────
os.makedirs(os.path.dirname(LOG_FILE), exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
    handlers=[
        logging.FileHandler(LOG_FILE),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# ── FastAPI app ────────────────────────────────────────────────
app = FastAPI(
    title="University Student Support Assistant",
    description="A self-hosted LLM backend for student queries",
    version="1.0.0"
)

# ── CORS middleware ────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Request models ─────────────────────────────────────────────
class QuestionRequest(BaseModel):
    question: str
    chat_id: str | None = None
    token: str | None = None

class RegisterRequest(BaseModel):
    username: str
    password: str

class LoginRequest(BaseModel):
    username: str
    password: str

class ChatSaveRequest(BaseModel):
    chat_id: str
    title: str
    messages: list
    timestamp: int

class SystemPromptRequest(BaseModel):
    prompt: str


# ── Auth helper ────────────────────────────────────────────────
def _get_username(authorization: str = Header(None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    token = authorization[7:]
    username = get_user_from_token(token)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return username


# ── Endpoints ──────────────────────────────────────────────────
@app.get("/")
def root():
    return {"message": "University Student Support Assistant is running."}


@app.get("/health")
def health_check():
    logger.info("Health check called")
    return {
        "status": "ok",
        "timestamp": datetime.now().isoformat(),
        "model": "llama3.2:1b"
    }


# ── Auth endpoints ─────────────────────────────────────────────
@app.post("/register")
def register(request: RegisterRequest):
    username = request.username.strip()
    password = request.password.strip()
    if not username or len(username) < 2:
        raise HTTPException(status_code=400, detail="Username must be at least 2 characters")
    if not password or len(password) < 4:
        raise HTTPException(status_code=400, detail="Password must be at least 4 characters")
    try:
        user = register_user(username, password)
        logger.info(f"User registered: {username}")
        return user
    except ValueError as e:
        raise HTTPException(status_code=409, detail=str(e))


@app.post("/login")
def login(request: LoginRequest):
    username = request.username.strip()
    password = request.password.strip()
    try:
        token = authenticate_user(username, password)
        logger.info(f"User logged in: {username}")
        return {"token": token, "username": username}
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))


@app.get("/profile")
def profile(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    token = authorization[7:]
    username = get_user_from_token(token)
    if not username:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return {"username": username}


@app.post("/logout")
def logout(authorization: str = Header(None)):
    if authorization and authorization.startswith("Bearer "):
        logout_user(authorization[7:])
    return {"message": "Logged out"}


# ── Chat history endpoints ─────────────────────────────────────
@app.get("/chats")
def list_chats(authorization: str = Header(None)):
    username = _get_username(authorization)
    return get_user_chats(username)


@app.post("/chats")
def save_chat_endpoint(request: ChatSaveRequest, authorization: str = Header(None)):
    username = _get_username(authorization)
    save_chat(username, request.chat_id, request.title, request.messages, request.timestamp)
    return {"message": "Chat saved"}


@app.get("/chats/{chat_id}")
def get_chat_endpoint(chat_id: str, authorization: str = Header(None)):
    username = _get_username(authorization)
    chat = get_chat(username, chat_id)
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    return chat


@app.delete("/chats/{chat_id}")
def delete_chat_endpoint(chat_id: str, authorization: str = Header(None)):
    username = _get_username(authorization)
    deleted = delete_chat(username, chat_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Chat not found")
    return {"message": "Chat deleted"}


# ── System prompt endpoints ────────────────────────────────────
@app.get("/system-prompt")
def get_prompt(authorization: str = Header(None)):
    _get_username(authorization)
    return {"prompt": get_system_prompt()}


@app.put("/system-prompt")
def update_prompt(request: SystemPromptRequest, authorization: str = Header(None)):
    _get_username(authorization)
    if not request.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be empty")
    set_system_prompt(request.prompt)
    logger.info("System prompt updated")
    return {"message": "System prompt updated"}


# ── Chat endpoint ──────────────────────────────────────────────
@app.post("/ask")
async def ask_question(request: QuestionRequest):
    question = request.question.strip()

    if not question:
        logger.warning("Empty question received")
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    conversation_history = ""
    if request.token:
        username = get_user_from_token(request.token)
        if username:
            conversation_history = get_conversation_context(username, request.chat_id)

    logger.info(f"Question received: {question}")

    async def event_stream():
        try:
            async for token in ask_llm_stream(question, conversation_history):
                yield f"data: {json.dumps({'token': token})}\n\n"
            yield "data: [DONE]\n\n"
        except httpx.ConnectError:
            logger.error("Could not connect to Ollama — is it running?")
            yield f"data: {json.dumps({'error': 'LLM service is unavailable. Please ensure Ollama is running.'})}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            logger.error(f"Unexpected error: {str(e)}")
            yield f"data: {json.dumps({'error': f'Internal server error: {str(e)}'})}\n\n"
            yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )


# ── Run directly ───────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=APP_HOST, port=APP_PORT, reload=True)
