"""
Owner: Madhura Ravishan (feat/backend-core)
Supabase Storage wrapper with safe local fallback when Supabase keys are not set.
"""
from pathlib import Path
from typing import Optional
import uuid

from app.core.config import settings

LOCAL_UPLOAD_DIR = Path(__file__).resolve().parent.parent.parent / "uploads"


def upload_bytes(bucket: str, filename: str, data: bytes, content_type: str = "application/octet-stream") -> str:
    """Upload bytes to Supabase Storage if configured, otherwise save locally for dev/demo."""
    ext = Path(filename).suffix or ""
    object_name = f"{uuid.uuid4().hex}{ext}"

    if settings.supabase_url and settings.supabase_service_role_key and "YOUR_PROJECT" not in settings.supabase_url:
        try:
            from supabase import create_client

            client = create_client(settings.supabase_url, settings.supabase_service_role_key)
            client.storage.from_(bucket).upload(
                object_name,
                data,
                file_options={"content-type": content_type},
            )
            return client.storage.from_(bucket).get_public_url(object_name)
        except Exception:
            pass

    target_dir = LOCAL_UPLOAD_DIR / bucket
    target_dir.mkdir(parents=True, exist_ok=True)
    target_path = target_dir / object_name
    target_path.write_bytes(data)
    return f"/uploads/{bucket}/{object_name}"


def get_bucket_name(kind: str) -> str:
    mapping = {
        "clips": settings.storage_bucket_clips,
        "overlays": settings.storage_bucket_overlays,
        "proofs": settings.storage_bucket_proofs,
    }
    return mapping.get(kind, settings.storage_bucket_proofs)
