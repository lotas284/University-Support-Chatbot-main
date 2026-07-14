import json
import httpx
from config import OLLAMA_BASE_URL, MODEL_NAME, get_system_prompt

async def ask_llm_stream(question: str, conversation_history: str = ""):
    """
    Sends a question to the Ollama API and yields response tokens as they arrive.
    """
    history_block = f"Conversation so far:\n{conversation_history}" if conversation_history else ""
    full_prompt = get_system_prompt().format(conversation_history=history_block, question=question)

    payload = {
        "model": MODEL_NAME,
        "prompt": full_prompt,
        "stream": True
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        async with client.stream(
            "POST",
            f"{OLLAMA_BASE_URL}/api/generate",
            json=payload
        ) as response:
            response.raise_for_status()
            async for line in response.aiter_lines():
                if not line.strip():
                    continue
                data = json.loads(line)
                token = data.get("response", "")
                if token:
                    yield token
                if data.get("done"):
                    return