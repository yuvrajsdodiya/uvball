
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .provider import ApiFootball, ProviderNotConfigured
from .store import read_snapshot, save_snapshot

app = FastAPI(
    title="UVBALL API",
    version="0.2.0",
    description="UEFA Champions League football data service"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        x.strip() for x in settings.cors_origins.split(",")
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

provider = ApiFootball()

DATA_METHODS = {
    "fixtures": provider.fixtures,
    "standings": provider.standings,
    "top_scorers": provider.top_scorers,
    "top_assists": provider.top_assists
}


@app.get("/health")
def health():
    return {
        "status": "ok",
        "competition": "UEFA Champions League",
        "season": settings.api_football_season
    }


@app.get("/api/overview")
def overview():
    keys = list(DATA_METHODS.keys())
    return {key: read_snapshot(key) for key in keys}


@app.get("/api/{kind}")
def cached_data(kind: str):
    if kind not in DATA_METHODS:
        raise HTTPException(404, "Unknown data resource")

    data = read_snapshot(kind)

    if not data:
        return {
            "data": [],
            "updated_at": None,
            "message": "No synced data yet. Run the sync endpoint."
        }

    return data


@app.get("/api/provider-preview/{kind}")
async def provider_preview(kind: str):
    if kind not in DATA_METHODS:
        raise HTTPException(404, "Unknown data resource")

    try:
        return {"data": await DATA_METHODS[kind]()}
    except ProviderNotConfigured as exc:
        raise HTTPException(503, str(exc))
    except Exception as exc:
        raise HTTPException(502, f"Provider request failed: {exc}")


@app.post("/api/sync")
async def sync_data():
    results = {}

    for kind, fetch_method in DATA_METHODS.items():
        try:
            data = await fetch_method()
            save_snapshot(kind, data)

            results[kind] = {
                "status": "saved",
                "records": len(data)
            }

        except Exception as exc:
            results[kind] = {
                "status": "failed",
                "error": str(exc)
            }

    if all(item["status"] == "failed" for item in results.values()):
        raise HTTPException(502, detail=results)

    return {
        "message": "UVBALL data sync completed",
        "season": settings.api_football_season,
        "results": results
    }
