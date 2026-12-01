# UCL 2027

A starter full-stack UEFA Champions League 2026/27 dashboard. The project is designed around a persistent database and scheduled data synchronisation; it does not require manual fixture or score edits once a supported provider is connected.

## Architecture

- `frontend/`: Next.js App Router dashboard (fixtures, standings, scorers, knockout overview).
- `backend/`: FastAPI service, API-Football adapter, cached API endpoints, scheduled sync entry point.
- `supabase/schema.sql`: PostgreSQL tables for competitions, teams, fixtures, players, events and sync state.

## Data provider and limitations

The initial adapter targets API-Football (`https://www.api-football.com/`). Its free plan currently advertises 100 requests/day and endpoints for fixtures, standings, events, lineups, top scorers and statistics. Coverage is season/competition-specific and must be checked before relying on any field. API documentation: `https://www.api-football.com/documentation-v3`.

API Ninjas is documented as a possible secondary source for UCL fixtures, standings, clubs and squads, but its free plan does not replace detailed lineups and match statistics. Do not merge providers' IDs without an explicit mapping table.

No provider can guarantee uninterrupted data delivery. The app preserves the last successful database snapshot, displays data freshness, and marks unavailable fields honestly. Check each provider's current terms, rate limits, attribution and commercial-use rules before public deployment.

## Setup

### 1. Supabase

1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Copy the project URL and service-role key into `backend/.env` (never expose the service-role key to the browser).

### 2. Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Set `API_FOOTBALL_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`. The app can start without credentials and will return an empty, clearly-labelled data state.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_API_URL=http://localhost:8000`.

## Synchronisation

Run `python -m app.sync` from `backend/` for a one-off sync. Schedule it using a hosted cron service or a persistent worker. The starter deliberately does not run an unbounded in-process scheduler: serverless instances can sleep/restart, and duplicate schedulers can waste the free API quota.

Suggested policy for a 100-request/day plan:

- Fixtures and standings: once daily when no match is in progress.
- Upcoming match lineups: one fetch around the expected announcement window, then one retry if absent.
- Live matches: prioritise live fixture/event updates and avoid repeatedly fetching every historical match.
- Player/fixture statistics: fetch after full time and cache permanently; refresh only if provider data changes.

For production, add a scheduler with a single distributed lock, exponential backoff, request-budget accounting and provider coverage checks. Configure schedules to stay within the provider's quota.

## Deployment

- Frontend: Vercel (free tier subject to current limits).
- Backend: a free-tier container host if available, or a scheduled worker/cron host. Free hosting may sleep and may not guarantee continuous live updates.
- Database: Supabase free tier subject to storage, egress and pause limits.

For a season-long unattended deployment, configure billing/usage alerts and verify free-tier limits. A free tier is not a guarantee of continuous uptime.

## Next implementation milestones

1. Confirm the 2026/27 UCL league ID, season ID and endpoint coverage from your API-Football dashboard.
2. Add robust upserts and provider-ID mapping to Supabase (the initial adapter includes the sync foundation).
3. Complete match events, lineups and player-stat normalisation based on actual provider response samples.
4. Add a protected admin diagnostics page, health checks, cron authentication and monitoring.
5. Add automated integration tests using saved API response fixtures.
