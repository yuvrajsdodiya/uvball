import asyncio
from datetime import datetime, timezone
from .provider import ApiFootball, ProviderNotConfigured
from .store import save_snapshot

async def run():
    api = ApiFootball()
    jobs = {"fixtures": api.fixtures, "standings": api.standings, "top_scorers": api.top_scorers, "top_assists": api.top_assists}
    for name, fn in jobs.items():
        try:
            result = await fn()
            saved = save_snapshot(name, result)
            print(f"{datetime.now(timezone.utc).isoformat()} {name}: {len(result)} records; persisted={saved}")
        except ProviderNotConfigured as exc:
            print(f"{name}: skipped ({exc})")
        except Exception as exc:
            print(f"{name}: FAILED ({exc})")

if __name__ == "__main__":
    asyncio.run(run())
