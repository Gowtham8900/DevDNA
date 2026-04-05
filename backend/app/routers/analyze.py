import re
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, field_validator

from app.services.github_service import fetch_github_data, calculate_stats, GitHubError
from app.services.ollama_service import generate_roast, check_ollama_health, OllamaError


router = APIRouter(prefix="/api")


class AnalyzeRequest(BaseModel):
    username: str

    @field_validator("username")
    @classmethod
    def validate_username(cls, v: str) -> str:
        v = v.strip().rstrip("/")
        if not v:
            raise ValueError("Username can't be empty. We need someone to roast.")

        # Full URL: https://github.com/user/anything...
        gh_match = re.match(r'^https?://(?:www\.)?github\.com/([a-zA-Z0-9\-]+)', v, re.IGNORECASE)
        if gh_match:
            v = gh_match.group(1)
        else:
            # No-protocol: github.com/user or www.github.com/user
            no_proto = re.match(r'^(?:www\.)?github\.com/([a-zA-Z0-9\-]+)', v, re.IGNORECASE)
            if no_proto:
                v = no_proto.group(1)
            else:
                # Strip @ prefix
                if v.startswith("@"):
                    v = v[1:]
                # If it looks like a path, take first segment
                if "/" in v:
                    v = v.split("/")[0]

        v = v.strip().rstrip("-")
        if not v:
            raise ValueError("Username can't be empty. We need someone to roast.")
        if not re.match(r'^[a-zA-Z0-9][a-zA-Z0-9\-]*$', v):
            raise ValueError("Invalid username. GitHub usernames are alphanumeric with hyphens. Even we know that.")
        if len(v) > 39:
            raise ValueError("Username too long. GitHub caps at 39 characters. Overachiever.")
        return v


@router.post("/analyze")
async def analyze(req: AnalyzeRequest):
    try:
        data = await fetch_github_data(req.username)
    except GitHubError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)

    stats = calculate_stats(data["profile"], data["repos"])

    try:
        roast = await generate_roast(stats)
    except OllamaError as e:
        raise HTTPException(status_code=503, detail=e.message)

    return {
        "username": stats["username"],
        "name": stats["name"],
        "avatar_url": stats["avatar_url"],
        "bio": stats["bio"],
        "stats": stats,
        "roast": roast,
    }


@router.get("/health")
async def health():
    ollama_ok = await check_ollama_health()
    return {
        "status": "alive" if ollama_ok else "degraded",
        "ollama": "connected" if ollama_ok else "unreachable — is Ollama running?",
        "message": "DevDNA is ready to destroy egos." if ollama_ok else "Our AI is also not showing up to work. You two would get along.",
    }
