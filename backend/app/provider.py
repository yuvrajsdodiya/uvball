import httpx
from .config import settings

class ProviderNotConfigured(RuntimeError):
    pass

class ApiFootball:
    def __init__(self):
        self.base = settings.api_football_base_url.rstrip("/")
        self.headers = {"x-apisports-key": settings.api_football_key}

    async def get(self, path: str, **params):
        if not settings.api_football_key:
            raise ProviderNotConfigured("API_FOOTBALL_KEY is not configured")
        async with httpx.AsyncClient(timeout=25) as client:
            response = await client.get(f"{self.base}/{path.lstrip('/')}", headers=self.headers, params=params)
            response.raise_for_status()
            payload = response.json()
            if payload.get("errors"):
                raise RuntimeError(f"API-Football returned errors: {payload['errors']}")
            return payload.get("response", [])

    async def fixtures(self):
        return await self.get("fixtures", league=settings.api_football_league_id, season=settings.api_football_season)

    async def standings(self):
        return await self.get("standings", league=settings.api_football_league_id, season=settings.api_football_season)

    async def top_scorers(self):
        return await self.get("players/topscorers", league=settings.api_football_league_id, season=settings.api_football_season)

    async def top_assists(self):
        return await self.get("players/topassists", league=settings.api_football_league_id, season=settings.api_football_season)
