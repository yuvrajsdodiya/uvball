from supabase import create_client
from datetime import datetime, timezone
from .config import settings


def client_or_none():
    if not settings.supabase_url or not settings.supabase_service_role_key:
        return None
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


def save_snapshot(kind: str, payload):
    """Persist provider snapshots. Requires the schema in supabase/schema.sql."""
    db = client_or_none()
    if not db:
        return False
    db.table("data_snapshots").upsert({"kind": kind, "payload": payload, "updated_at": datetime.now(timezone.utc).isoformat()}, on_conflict="kind").execute()
    return True


def read_snapshot(kind: str):
    db = client_or_none()
    if not db:
        return None
    result = db.table("data_snapshots").select("payload,updated_at").eq("kind", kind).limit(1).execute()
    return result.data[0] if result.data else None
