import hashlib
import json
import os
import uuid

USERS_FILE = os.path.join(os.path.dirname(__file__), "users.json")
TOKENS_FILE = os.path.join(os.path.dirname(__file__), "tokens.json")

def _load_users():
    if not os.path.exists(USERS_FILE):
        return {}
    with open(USERS_FILE, "r") as f:
        return json.load(f)

def _save_users(users):
    with open(USERS_FILE, "w") as f:
        json.dump(users, f, indent=2)

def _load_tokens():
    if not os.path.exists(TOKENS_FILE):
        return {}
    with open(TOKENS_FILE, "r") as f:
        return json.load(f)

def _save_tokens(tokens_data):
    with open(TOKENS_FILE, "w") as f:
        json.dump(tokens_data, f, indent=2)

tokens = _load_tokens()

def _hash_password(password: str, salt: str = None) -> tuple:
    if salt is None:
        salt = uuid.uuid4().hex[:16]
    h = hashlib.sha256((salt + password).encode()).hexdigest()
    return salt, h

def register_user(username: str, password: str) -> dict:
    users = _load_users()
    if username in users:
        raise ValueError("Username already exists")
    salt, h = _hash_password(password)
    users[username] = {"salt": salt, "hash": h}
    _save_users(users)
    return {"username": username}

def authenticate_user(username: str, password: str) -> str:
    users = _load_users()
    if username not in users:
        raise ValueError("Invalid username or password")
    record = users[username]
    _, expected = _hash_password(password, record["salt"])
    if expected != record["hash"]:
        raise ValueError("Invalid username or password")
    token = uuid.uuid4().hex
    tokens[token] = username
    _save_tokens(tokens)
    return token

def get_user_from_token(token: str) -> str:
    return tokens.get(token)

def logout_user(token: str):
    tokens.pop(token, None)
    _save_tokens(tokens)
