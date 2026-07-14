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


def get_conversation_context(username: str, current_chat_id: str | None = None, max_messages: int = 30) -> str:
    chats = _load_chats()
    user_chats = chats.get(username, {})
    if not user_chats:
        return ""

    all_chats = []
    for cid, data in user_chats.items():
        if cid == current_chat_id:
            continue
        if data.get("messages"):
            all_chats.append((data.get("timestamp", 0), cid, data["title"], data["messages"]))

    all_chats.sort(key=lambda c: c[0], reverse=True)

    lines = []
    total = 0
    for _ts, cid, title, messages in all_chats:
        recent = messages[-10:]
        for msg in recent:
            role = "Student" if msg.get("role") == "user" else "Assistant"
            content = msg.get("content", "").strip()
            if content and total < max_messages:
                lines.append(f"{role}: {content}")
                total += 1
        if total >= max_messages:
            break

    if current_chat_id:
        current = user_chats.get(current_chat_id)
        if current and current.get("messages"):
            for msg in current["messages"][-10:]:
                role = "Student" if msg.get("role") == "user" else "Assistant"
                content = msg.get("content", "").strip()
                if content and total < max_messages:
                    lines.append(f"{role}: {content}")
                    total += 1

    return "\n".join(lines)
