"""Local capability-link storage for the two-view SignBack prototype."""

from __future__ import annotations

import hmac
import json
import os
import secrets
import threading
import time
import uuid
from pathlib import Path


ROOT = Path(__file__).resolve().parent / "data" / "loops"
LOCK = threading.Lock()
FIELDS = ("action", "owner", "when")


def clean_fields(value: object) -> dict:
    if not isinstance(value, dict):
        raise ValueError("Action, owner, and timing are required.")
    result = {field: str(value.get(field, "")).strip()[:180] for field in FIELDS}
    if any(not item for item in result.values()):
        raise ValueError("Complete the action, owner, and timing fields.")
    return result


def path_for(loop_id: str) -> Path:
    if len(loop_id) != 32 or any(char not in "0123456789abcdef" for char in loop_id):
        raise ValueError("Invalid receipt ID.")
    return ROOT / f"{loop_id}.json"


def read(loop_id: str, token: str) -> tuple[dict, str]:
    path = path_for(loop_id)
    if not path.is_file():
        raise FileNotFoundError("Receipt not found.")
    data = json.loads(path.read_text(encoding="utf-8"))
    if hmac.compare_digest(token, data["signer_token"]):
        return data, "signer"
    if hmac.compare_digest(token, data["teammate_token"]):
        return data, "teammate"
    raise PermissionError("This invitation link is invalid.")


def public_view(data: dict, role: str) -> dict:
    view = {
        "id": data["id"], "role": role, "approved_text": data["approved_text"],
        "source_name": data["source_name"], "status": data["status"],
        "proposal": data.get("proposal"), "correction": data.get("correction", ""),
        "updated_at": data["updated_at"],
    }
    if role == "signer":
        view["intent"] = data["intent"]
        view["history"] = data.get("history", [])
    return view


def write(data: dict) -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    destination = path_for(data["id"])
    temporary = destination.with_suffix(".tmp")
    temporary.write_text(json.dumps(data), encoding="utf-8")
    os.chmod(temporary, 0o600)
    temporary.replace(destination)


def create(payload: dict) -> tuple[dict, str, str]:
    approved_text = str(payload.get("approved_text", "")).strip()[:6000]
    if not approved_text:
        raise ValueError("Approve the English draft first.")
    intent = clean_fields(payload.get("intent"))
    loop_id = uuid.uuid4().hex
    signer_token, teammate_token = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
    data = {
        "id": loop_id, "signer_token": signer_token, "teammate_token": teammate_token,
        "approved_text": approved_text,
        "source_name": str(payload.get("source_name", "Signed update"))[:150],
        "intent": intent, "proposal": None, "correction": "", "status": "awaiting_teammate",
        "history": [], "updated_at": int(time.time()),
    }
    with LOCK:
        write(data)
    return data, signer_token, teammate_token


def update(loop_id: str, token: str, action: str, payload: dict) -> dict:
    with LOCK:
        data, role = read(loop_id, token)
        now = int(time.time())
        if action == "restatement" and role == "teammate":
            if data["status"] == "confirmed":
                raise ValueError("This receipt is already confirmed.")
            proposal = clean_fields(payload)
            data["proposal"] = proposal
            data["status"] = "needs_signer_review"
            data["history"].append({"role": role, "action": "restated", "value": proposal, "at": now})
        elif action == "clarification" and role == "signer":
            if data["status"] != "needs_signer_review":
                raise ValueError("Wait for a teammate restatement first.")
            correction = str(payload.get("text", "")).strip()[:300]
            if not correction:
                raise ValueError("Add a clarification.")
            data["correction"] = correction
            data["status"] = "needs_recipient_revision"
            data["history"].append({"role": role, "action": "clarified", "text": correction, "at": now})
        elif action == "confirm" and role == "signer":
            if data["status"] != "needs_signer_review":
                raise ValueError("Wait for a teammate restatement first.")
            data["status"] = "confirmed"
            data["history"].append({"role": role, "action": "confirmed", "at": now})
        else:
            raise PermissionError("This invitation cannot perform that action.")
        data["updated_at"] = now
        write(data)
        return public_view(data, role)
