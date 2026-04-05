import httpx
import json
import re
from typing import Any

from app.prompts.devdna_prompt import build_roast_prompt


OLLAMA_URL = "http://localhost:11434"
MODEL = "gemma3:4b"


class OllamaError(Exception):
    def __init__(self, message: str):
        self.message = message
        super().__init__(message)


async def check_ollama_health() -> bool:
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{OLLAMA_URL}/api/tags")
            return resp.status_code == 200
    except httpx.ConnectError:
        return False


async def generate_roast(stats: dict[str, Any]) -> dict[str, Any]:
    prompt = build_roast_prompt(stats)

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            resp = await client.post(
                f"{OLLAMA_URL}/api/generate",
                json={
                    "model": MODEL,
                    "prompt": prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0.9,
                        "top_p": 0.95,
                        "num_predict": 1024,
                    },
                },
            )
    except httpx.ConnectError:
        raise OllamaError(
            "Our AI is also not showing up to work. You two would get along. (Is Ollama running on localhost:11434?)"
        )

    if resp.status_code != 200:
        raise OllamaError(f"Ollama returned {resp.status_code}. Even the AI wants nothing to do with your profile.")

    raw = resp.json().get("response", "")

    # Try to extract JSON from the response
    try:
        result = json.loads(raw)
    except json.JSONDecodeError:
        # Try to find JSON in the response
        json_match = re.search(r'\{[\s\S]*\}', raw)
        if json_match:
            try:
                result = json.loads(json_match.group())
            except json.JSONDecodeError:
                raise OllamaError("The AI had a stroke trying to roast you. That's somehow more embarrassing.")
        else:
            raise OllamaError("The AI had a stroke trying to roast you. That's somehow more embarrassing.")

    # Validate required fields
    required = [
        "personality_type", "personality_label", "personality_emoji",
        "one_liner", "verdict", "crimes", "one_redeeming_quality",
        "dev_score", "dev_score_label", "threat_level",
    ]
    for field in required:
        if field not in result:
            raise OllamaError(f"AI response missing '{field}'. It couldn't even finish a JSON object. Sounds familiar?")

    # Ensure dev_score is an int
    try:
        result["dev_score"] = int(result["dev_score"])
    except (ValueError, TypeError):
        result["dev_score"] = 42

    # Ensure crimes is a list
    if not isinstance(result["crimes"], list):
        result["crimes"] = [str(result["crimes"])]

    # Validate threat_level
    valid_threats = ["HARMLESS", "CHAOTIC", "CONCERNING", "UNHINGED", "ACTUAL_THREAT"]
    if result["threat_level"] not in valid_threats:
        result["threat_level"] = "CONCERNING"

    return result
