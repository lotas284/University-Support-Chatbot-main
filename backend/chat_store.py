import json
import os

CHATS_FILE = os.path.join(os.path.dirname(__file__), "chats.json")


def _load_chats():
    if not os.path.exists(CHATS_FILE):
        return {}
    with open(CHATS_FILE, "r") as f:
        return json.load(f)


def _save_chats(chats):
    with open(CHATS_FILE, "w") as f:
        json.dump(chats, f, indent=2)


def save_chat(username: str, chat_id: str, title: str, messages: list, timestamp: int):
    chats = _load_chats()
    if username not in chats:
        chats[username] = {}
    chats[username][chat_id] = {
        "title": title,
        "messages": messages,
        "timestamp": timestamp,
    }
    _save_chats(chats)


def get_user_chats(username: str) -> list:
    chats = _load_chats()
    user_chats = chats.get(username, {})
    result = []
    for chat_id, data in user_chats.items():
        result.append({
            "id": chat_id,
            "title": data["title"],
            "timestamp": data["timestamp"],
        })
    result.sort(key=lambda c: c["timestamp"], reverse=True)
    return result


def get_chat(username: str, chat_id: str) -> dict | None:
    chats = _load_chats()
    user_chats = chats.get(username, {})
    return user_chats.get(chat_id)


def delete_chat(username: str, chat_id: str) -> bool:
    chats = _load_chats()
    user_chats = chats.get(username, {})
    if chat_id in user_chats:
        del user_chats[chat_id]
        _save_chats(chats)
        return True
    return False
