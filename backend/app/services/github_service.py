import httpx
from datetime import datetime, timezone
from typing import Any


GITHUB_API = "https://api.github.com"

TUTORIAL_KEYWORDS = ["learn", "tutorial", "course", "practice", "test", "demo", "hello", "todo", "example"]
UNFINISHED_KEYWORDS = ["wip", "v2", "new", "rewrite", "final", "fix"]


class GitHubError(Exception):
    def __init__(self, status_code: int, message: str):
        self.status_code = status_code
        self.message = message
        super().__init__(message)


async def fetch_github_data(username: str) -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=15.0) as client:
        headers = {"Accept": "application/vnd.github.v3+json"}

        profile_resp = await client.get(f"{GITHUB_API}/users/{username}", headers=headers)

        if profile_resp.status_code == 404:
            raise GitHubError(404, "User not found. Even GitHub doesn't know who you are.")
        if profile_resp.status_code == 403:
            raise GitHubError(
                403,
                "GitHub said slow down. Your repos will still be abandoned when we try again. (Rate limit: 60 req/hour unauthenticated)",
            )
        if profile_resp.status_code != 200:
            raise GitHubError(profile_resp.status_code, f"GitHub returned {profile_resp.status_code}. Even their API doesn't want to deal with you.")

        profile = profile_resp.json()

        # Fetch repos (up to 300 via pagination)
        all_repos: list[dict] = []
        page = 1
        while page <= 3:
            repos_resp = await client.get(
                f"{GITHUB_API}/users/{username}/repos",
                params={"per_page": 100, "sort": "updated", "page": page},
                headers=headers,
            )
            if repos_resp.status_code == 403:
                raise GitHubError(
                    403,
                    "GitHub said slow down. Your repos will still be abandoned when we try again. (Rate limit: 60 req/hour unauthenticated)",
                )
            if repos_resp.status_code != 200:
                break

            batch = repos_resp.json()
            if not batch:
                break
            all_repos.extend(batch)
            page += 1

    return {"profile": profile, "repos": all_repos}


def calculate_stats(profile: dict[str, Any], repos: list[dict[str, Any]]) -> dict[str, Any]:
    now = datetime.now(timezone.utc)

    total_repos = len(repos)

    finished_repos = sum(1 for r in repos if r.get("stargazers_count", 0) >= 10 or r.get("forks_count", 0) >= 5)

    abandoned_repos = 0
    for r in repos:
        pushed = r.get("pushed_at")
        if pushed:
            pushed_dt = datetime.fromisoformat(pushed.replace("Z", "+00:00"))
            if (now - pushed_dt).days > 180:
                abandoned_repos += 1

    forked_repos = sum(1 for r in repos if r.get("fork", False))

    # Language stats
    lang_count: dict[str, int] = {}
    for r in repos:
        lang = r.get("language")
        if lang:
            lang_count[lang] = lang_count.get(lang, 0) + 1

    most_used_language = max(lang_count, key=lang_count.get) if lang_count else "None"
    languages_used = sorted(lang_count.keys())

    avg_repo_size = round(sum(r.get("size", 0) for r in repos) / max(total_repos, 1), 1)
    total_stars = sum(r.get("stargazers_count", 0) for r in repos)

    # Latest commit
    push_dates = []
    for r in repos:
        pushed = r.get("pushed_at")
        if pushed:
            push_dates.append(datetime.fromisoformat(pushed.replace("Z", "+00:00")))

    latest_commit_date = max(push_dates) if push_dates else None
    days_since_last_commit = (now - latest_commit_date).days if latest_commit_date else 9999

    # Tutorial repos
    tutorial_repos = sum(
        1
        for r in repos
        if any(kw in r.get("name", "").lower() for kw in TUTORIAL_KEYWORDS)
    )

    # Unfinished repos
    unfinished_repos = sum(
        1
        for r in repos
        if any(kw in r.get("name", "").lower() for kw in UNFINISHED_KEYWORDS)
    )

    # Account age
    created = profile.get("created_at", "")
    if created:
        created_dt = datetime.fromisoformat(created.replace("Z", "+00:00"))
        account_age_years = round((now - created_dt).days / 365.25, 1)
    else:
        account_age_years = 0

    return {
        "username": profile.get("login", ""),
        "name": profile.get("name") or profile.get("login", ""),
        "bio": profile.get("bio") or "",
        "location": profile.get("location") or "",
        "company": profile.get("company") or "",
        "avatar_url": profile.get("avatar_url", ""),
        "followers": profile.get("followers", 0),
        "following": profile.get("following", 0),
        "total_repos": total_repos,
        "finished_repos": finished_repos,
        "abandoned_repos": abandoned_repos,
        "forked_repos": forked_repos,
        "most_used_language": most_used_language,
        "languages_used": languages_used,
        "language_counts": lang_count,
        "avg_repo_size_kb": avg_repo_size,
        "total_stars": total_stars,
        "latest_commit_date": latest_commit_date.isoformat() if latest_commit_date else None,
        "days_since_last_commit": days_since_last_commit,
        "tutorial_repos": tutorial_repos,
        "unfinished_repos": unfinished_repos,
        "account_age_years": account_age_years,
    }
