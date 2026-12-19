"""SignBack prototype server and Sign-Speak API proxy.

The browser never receives the API key. Public binding requires a judge password.
Browser receipts persist locally; shared loops use temporary server storage.
"""

from __future__ import annotations

import json
import hashlib
import hmac
import mimetypes
import os
import re
import ssl
import threading
import time
import uuid
from collections import deque
from http.cookies import SimpleCookie
import loop_store
from concurrent.futures import ThreadPoolExecutor
from email import policy
from email.parser import BytesParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, unquote, urlparse
from urllib.request import Request, urlopen

try:
    import certifi
except ImportError:
    certifi = None


ROOT = Path(__file__).resolve().parent
API_ROOT = "https://api.sign-speak.com/v1"
PUBLIC_FILES = {"index.html", "workspace.html", "teammate.html", "teammate.js", "styles.css", "studio.css", "app.js", "studio.js", "meaning.js", "signer-sample.png"}
MAX_UPLOAD_BYTES = 20 * 1024 * 1024
PUBLIC_UPLOADS_PER_HOUR = 12
UPLOAD_TIMES: deque[float] = deque()
UPLOAD_LOCK = threading.Lock()
JOBS: dict[str, dict] = {}
JOBS_LOCK = threading.Lock()
CREDITS_EXHAUSTED = threading.Event()
POOL = ThreadPoolExecutor(max_workers=2, thread_name_prefix="signback-iris")


def load_local_env() -> None:
    """Read the local secret file without exposing it to the browser."""
    path = ROOT / ".env"
    if not path.is_file():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        name, value = line.split("=", 1)
        name = name.strip()
        if name not in {"SIGN_SPEAK_API_KEY", "SIGNBACK_JUDGE_PASSWORD", "PORT", "HOST"}:
            continue
        value = value.strip().strip('"').strip("'")
        if value:
            os.environ.setdefault(name, value)


class ApiFailure(Exception):
    def __init__(self, message: str, status: int = 502):
        super().__init__(message)
        self.status = status


def api_request(method: str, path_or_url: str, *, body: bytes | None = None,
                content_type: str | None = None) -> tuple[int, dict, dict[str, str]]:
    if CREDITS_EXHAUSTED.is_set() and method != "DELETE":
        raise ApiFailure("Sign-Speak free API credits are exhausted. Translation is paused.", 402)
    key = os.getenv("SIGN_SPEAK_API_KEY", "").strip()
    if not key:
        raise ApiFailure("Add SIGN_SPEAK_API_KEY to .env, then restart SignBack.", 503)

    parsed = urlparse(path_or_url)
    if parsed.scheme:
        if parsed.scheme != "https" or parsed.hostname != "api.sign-speak.com":
            raise ApiFailure("The API returned an unexpected job URL.")
        url = path_or_url
    else:
        url = ("https://api.sign-speak.com" if path_or_url.startswith("/v1/") else API_ROOT) + path_or_url

    headers = {"Authorization": f"Bearer {key}", "Accept": "application/json"}
    if content_type:
        headers["Content-Type"] = content_type
    request = Request(url, data=body, headers=headers, method=method)
    try:
        context = ssl.create_default_context(cafile=certifi.where()) if certifi else ssl.create_default_context()
        with urlopen(request, timeout=90, context=context) as response:
            raw = response.read()
            parsed_body = json.loads(raw.decode("utf-8")) if raw else {}
            return response.status, parsed_body, dict(response.headers.items())
    except HTTPError as error:
        if error.code == 402:
            CREDITS_EXHAUSTED.set()
            raise ApiFailure("Sign-Speak free API credits are exhausted. Translation is paused.", 402)
        raw = error.read()
        try:
            detail = json.loads(raw.decode("utf-8")) if raw else {}
        except (UnicodeDecodeError, json.JSONDecodeError):
            detail = {}
        message = detail.get("message") or detail.get("error") or f"Sign-Speak returned HTTP {error.code}."
        if isinstance(message, dict):
            message = message.get("message") or message.get("code") or "The API request failed."
        raise ApiFailure(str(message), error.code)
    except (URLError, TimeoutError) as error:
        raise ApiFailure(f"Could not reach Sign-Speak: {getattr(error, 'reason', error)}", 502)
    except (UnicodeDecodeError, json.JSONDecodeError):
        raise ApiFailure("Sign-Speak returned a response that could not be read.", 502)


def multipart_upload(filename: str, mime_type: str, video: bytes) -> dict:
    boundary = "----SignBack" + uuid.uuid4().hex
    safe_name = re.sub(r"[^A-Za-z0-9._-]", "_", filename)[:100] or "signed-update.mp4"
    parts = [
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"purpose\"\r\n\r\ninput\r\n".encode(),
        (
            f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{safe_name}\"\r\n"
            f"Content-Type: {mime_type or 'application/octet-stream'}\r\n\r\n"
        ).encode(),
        video,
        f"\r\n--{boundary}--\r\n".encode(),
    ]
    _, result, _ = api_request(
        "POST", "/files", body=b"".join(parts),
        content_type=f"multipart/form-data; boundary={boundary}",
    )
    return result


def unwrap(payload: dict) -> dict:
    if isinstance(payload.get("data"), dict):
        return payload["data"]
    return payload


def process_translation(job_id: str, filename: str, mime_type: str, video: bytes, hint: str) -> None:
    remote_file_id = None
    try:
        update_job(job_id, status="uploading", message="Securely sending the clip to Sign-Speak…")
        uploaded = unwrap(multipart_upload(filename, mime_type, video))
        remote_file_id = uploaded.get("id") or uploaded.get("file_id")
        if not remote_file_id:
            raise ApiFailure("Sign-Speak did not return a file ID.")

        deadline = time.monotonic() + 120
        while True:
            file_status = str(uploaded.get("status", "processing")).lower()
            if file_status == "ready":
                break
            if file_status in {"rejected", "failed", "error"}:
                raise ApiFailure(uploaded.get("error") or "The clip was rejected by Sign-Speak.", 422)
            if time.monotonic() >= deadline:
                raise ApiFailure("The video is still being prepared. Please try a shorter clip.", 504)
            update_job(job_id, status="preparing", message="Preparing your video for recognition…")
            time.sleep(1.5)
            _, uploaded_response, _ = api_request("GET", f"/files/{remote_file_id}")
            uploaded = unwrap(uploaded_response)

        update_job(job_id, status="translating", message="IRIS 5 is translating your ASL update…")
        body = {
            "model": "iris.5.glance",
            "input": {"file_id": remote_file_id},
            "response_format": "srt",
        }
        if hint:
            body["hint"] = hint[:500]
        _, created, response_headers = api_request(
            "POST", "/sign/translations", body=json.dumps(body).encode("utf-8"),
            content_type="application/json",
        )
        result = unwrap(created)
        translation_id = result.get("id") or result.get("translation_id")
        # The resource ID is the stable polling path. Some Location headers
        # include /v1, which must not be appended to API_ROOT a second time.
        job_url = f"/sign/translations/{translation_id}" if translation_id else response_headers.get("Location") or response_headers.get("location")
        if not job_url:
            if result.get("text") or result.get("segments"):
                finish_job(job_id, result)
                return
            raise ApiFailure("Sign-Speak did not return a translation job location.")

        deadline = time.monotonic() + 240
        while True:
            if time.monotonic() >= deadline:
                raise ApiFailure("IRIS 5 is taking longer than expected. Try again with a shorter clip.", 504)
            time.sleep(1.5)
            _, polled, _ = api_request("GET", job_url)
            result = unwrap(polled)
            status = str(result.get("status", "")).lower()
            if status in {"completed", "succeeded", "success", "done"} or result.get("text") or result.get("segments"):
                finish_job(job_id, result)
                return
            if status in {"failed", "error", "rejected", "cancelled", "canceled"}:
                raise ApiFailure(result.get("error") or "IRIS 5 could not translate this clip. Please review the video and try again.", 422)
            update_job(job_id, status="translating", message="IRIS 5 is working. This can take a little while…")
    except ApiFailure as error:
        update_job(job_id, status="error", error=str(error), http_status=error.status)
    except Exception as error:  # Keep internal traces out of the browser response.
        update_job(job_id, status="error", error=f"SignBack could not complete the translation ({type(error).__name__}).")
    finally:
        # Sign-Speak retains uploaded files until deleted (unless account policy expires them).
        if remote_file_id:
            try:
                api_request("DELETE", f"/files/{remote_file_id}")
            except Exception:
                pass


def finish_job(job_id: str, result: dict) -> None:
    text = result.get("text")
    segments = result.get("segments")
    prediction = result.get("prediction")
    if not text and isinstance(prediction, list):
        text = " ".join(str(item.get("text", "")) for item in prediction if isinstance(item, dict)).strip()
        if not segments:
            segments = prediction
    if not text and isinstance(segments, list):
        text = " ".join(str(item.get("text", "")) for item in segments if isinstance(item, dict)).strip()
    clean_segments = []
    if isinstance(segments, list):
        for item in segments:
            if not isinstance(item, dict):
                continue
            clean_segments.append({
                "start": item.get("start", item.get("start_time")),
                "end": item.get("end", item.get("end_time")),
                "text": item.get("text", item.get("prediction", "")),
                "confidence": item.get("confidence"),
            })
    update_job(job_id, status="completed", message="Draft ready for your review.", result={
        "text": str(text or ""),
        "segments": clean_segments,
        "model": result.get("model", "iris.5.glance"),
    })


def update_job(job_id: str, **changes) -> None:
    with JOBS_LOCK:
        if job_id in JOBS:
            JOBS[job_id].update(changes)


def create_job(filename: str, mime_type: str, video: bytes, hint: str) -> str:
    if CREDITS_EXHAUSTED.is_set():
        raise ApiFailure("Sign-Speak free API credits are exhausted. Translation is paused.", 402)
    if os.getenv("PUBLIC_DEPLOYMENT") == "1":
        now = time.monotonic()
        with UPLOAD_LOCK:
            while UPLOAD_TIMES and now - UPLOAD_TIMES[0] >= 3600:
                UPLOAD_TIMES.popleft()
            if len(UPLOAD_TIMES) >= PUBLIC_UPLOADS_PER_HOUR:
                raise ApiFailure("The public demo has reached its hourly translation limit. Please try later.", 429)
            UPLOAD_TIMES.append(now)
    job_id = uuid.uuid4().hex
    with JOBS_LOCK:
        JOBS[job_id] = {"id": job_id, "status": "queued", "message": "Your update is in the queue."}
    POOL.submit(process_translation, job_id, filename, mime_type, video, hint)
    return job_id


class SignBackHandler(BaseHTTPRequestHandler):
    server_version = "SignBackLocal/1.0"

    def log_message(self, format: str, *args) -> None:
        # Keep local logs useful without printing request bodies or credentials.
        print(f"{self.log_date_time_string()} {self.address_string()} {format % args}")

    def send_json(self, status: int, payload: dict) -> None:
        encoded = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(encoded)

    def expected_session(self) -> str:
        password = os.getenv("SIGNBACK_JUDGE_PASSWORD", "")
        return hmac.new(password.encode(), b"signback-judge-session-v1", hashlib.sha256).hexdigest()

    def has_access(self) -> bool:
        if not os.getenv("SIGNBACK_JUDGE_PASSWORD"):
            return True
        try:
            cookies = SimpleCookie()
            cookies.load(self.headers.get("Cookie", ""))
            session = cookies.get("signback_session")
            return bool(session and hmac.compare_digest(session.value, self.expected_session()))
        except Exception:
            return False

    def login_page(self, failed: bool = False) -> None:
        message = '<p class="error">That password did not match. Please try again.</p>' if failed else ''
        body = ('''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SignBack · Judge access</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#101c2a;color:#f9f7f2;font:18px system-ui,sans-serif}main{width:min(430px,calc(100% - 48px));padding:40px;border-radius:24px;background:#203445;box-shadow:0 18px 60px #0005}h1{font-size:34px;margin:0 0 12px}p{line-height:1.5}label{display:block;margin:28px 0 8px}input{box-sizing:border-box;width:100%;padding:14px;border-radius:10px;border:2px solid #accbc9;font:inherit}button{margin-top:18px;width:100%;padding:14px;border:0;border-radius:10px;background:#bce4da;color:#102624;font:700 18px system-ui;cursor:pointer}.error{color:#ffb3a8}</style>
<main><h1>SignBack</h1><p>Enter the judge access password to try the ASL update demo.</p>''' + message + '''<form method="post" action="/login"><label for="password">Judge access password</label><input id="password" name="password" type="password" autocomplete="current-password" required autofocus><input id="next" name="next" type="hidden"><button type="submit">Open demo</button></form></main><script>document.getElementById('next').value=location.pathname+location.search+location.hash</script></html>''').encode("utf-8")
        self.send_response(401 if failed else 200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        self.wfile.write(body)

    def login(self) -> None:
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length < 1 or length > 4096:
                raise ValueError("Invalid login request")
            fields = parse_qs(self.rfile.read(length).decode("utf-8"), keep_blank_values=True)
            supplied = fields.get("password", [""])[0]
            expected = os.getenv("SIGNBACK_JUDGE_PASSWORD", "")
            if not expected or not hmac.compare_digest(supplied, expected):
                self.login_page(failed=True)
                return
            destination = fields.get("next", ["/"])[0]
            if not destination.startswith("/") or destination.startswith("//") or "\r" in destination or "\n" in destination:
                destination = "/"
            self.send_response(303)
            self.send_header("Location", destination)
            cookie = f"signback_session={self.expected_session()}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200"
            if os.getenv("PUBLIC_DEPLOYMENT") == "1":
                cookie += "; Secure"
            self.send_header("Set-Cookie", cookie)
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
        except (ValueError, UnicodeDecodeError):
            self.send_json(400, {"error": "Invalid login request."})

    def do_GET(self) -> None:
        path = urlparse(self.path).path
        if path == "/api/health":
            self.send_json(200, {"ok": True})
            return
        if path == "/login":
            self.login_page()
            return
        if not self.has_access():
            if path.startswith("/api/"):
                self.send_json(401, {"error": "Judge access is required. Reload the page to sign in."})
            else:
                self.login_page()
            return
        if path == "/api/status":
            self.send_json(200, {"api_configured": bool(os.getenv("SIGN_SPEAK_API_KEY", "").strip()) and not CREDITS_EXHAUSTED.is_set(),
                                 "credits_exhausted": CREDITS_EXHAUSTED.is_set()})
            return
        if path.startswith("/api/translations/"):
            job_id = path.rsplit("/", 1)[-1]
            with JOBS_LOCK:
                job = JOBS.get(job_id)
            if not job:
                self.send_json(404, {"error": "This translation is no longer available. Start again from your clip."})
            else:
                self.send_json(200, job)
            return
        if re.fullmatch(r"/api/loops/[0-9a-f]{32}", path):
            try:
                data, role = loop_store.read(path.rsplit("/", 1)[-1], self.loop_token())
                self.send_json(200, loop_store.public_view(data, role))
            except (PermissionError, FileNotFoundError, ValueError) as error:
                self.send_json(403 if isinstance(error, PermissionError) else 404, {"error": str(error)})
            return
        self.serve_static(path)

    def loop_token(self) -> str:
        authorization = self.headers.get("Authorization", "")
        return authorization.removeprefix("Bearer ") if authorization.startswith("Bearer ") else ""

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        if path == "/login":
            self.login()
            return
        if not self.has_access():
            self.send_json(401, {"error": "Judge access is required. Reload the page to sign in."})
            return
        if path == "/api/loops" or re.fullmatch(r"/api/loops/[0-9a-f]{32}/(restatement|clarification|confirm)", path):
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if length < 0 or length > 12000:
                    raise ValueError("This message is too long.")
                payload = json.loads(self.rfile.read(length) or b"{}")
                if not isinstance(payload, dict):
                    raise ValueError("Invalid message.")
                if path == "/api/loops":
                    data, signer_token, teammate_token = loop_store.create(payload)
                    self.send_json(201, {"id": data["id"], "signer_token": signer_token,
                        "teammate_url": f"/teammate.html#id={data['id']}&token={teammate_token}"})
                else:
                    _, _, _, loop_id, action = path.split("/")
                    self.send_json(200, loop_store.update(loop_id, self.loop_token(), action, payload))
            except PermissionError as error:
                self.send_json(403, {"error": str(error)})
            except FileNotFoundError as error:
                self.send_json(404, {"error": str(error)})
            except (ValueError, TypeError, json.JSONDecodeError) as error:
                self.send_json(400, {"error": str(error)})
            return
        if self.path != "/api/translations":
            self.send_json(404, {"error": "Route not found."})
            return
        if CREDITS_EXHAUSTED.is_set():
            self.send_json(402, {"error": "Sign-Speak free API credits are exhausted. Translation is paused."})
            return
        if not os.getenv("SIGN_SPEAK_API_KEY", "").strip():
            self.send_json(503, {"error": "IRIS is not connected yet. Add SIGN_SPEAK_API_KEY to .env and restart SignBack."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(400, {"error": "Invalid upload size."})
            return
        if length <= 0 or length > MAX_UPLOAD_BYTES + 2_000_000:
            self.send_json(413, {"error": "Choose a video smaller than 20 MB."})
            return
        content_type = self.headers.get("Content-Type", "")
        if not content_type.startswith("multipart/form-data"):
            self.send_json(415, {"error": "Upload a video file to continue."})
            return
        raw = self.rfile.read(length)
        try:
            message = BytesParser(policy=policy.default).parsebytes(
                f"Content-Type: {content_type}\r\nMIME-Version: 1.0\r\n\r\n".encode() + raw
            )
            fields = {}
            video = None
            filename = "signed-update.mp4"
            mime_type = "video/mp4"
            for part in message.iter_parts():
                name = part.get_param("name", header="content-disposition")
                if name == "file":
                    video = part.get_payload(decode=True)
                    filename = part.get_filename() or filename
                    mime_type = part.get_content_type() or mime_type
                elif name:
                    fields[name] = (part.get_payload(decode=True) or b"").decode("utf-8", "replace")
            if not video:
                raise ValueError("No video file was included.")
            if len(video) > MAX_UPLOAD_BYTES:
                raise ValueError("Choose a video smaller than 20 MB.")
            if not mime_type.startswith("video/"):
                raise ValueError("Choose a video file.")
            model = fields.get("model", "iris.5.glance")
            if model != "iris.5.glance":
                raise ValueError("This prototype is configured for IRIS 5 Glance.")
            job_id = create_job(filename, mime_type, video, fields.get("hint", "").strip())
            self.send_json(202, {"id": job_id, "status": "queued"})
        except ApiFailure as error:
            self.send_json(error.status, {"error": str(error)})
        except (ValueError, TypeError) as error:
            self.send_json(400, {"error": str(error)})
        except Exception:
            self.send_json(400, {"error": "We couldn’t read that video upload. Try another clip."})

    def serve_static(self, request_path: str) -> None:
        decoded = unquote(request_path)
        relative = "index.html" if decoded in {"", "/"} else decoded.lstrip("/")
        if relative not in PUBLIC_FILES:
            self.send_error(404)
            return
        candidate = (ROOT / relative).resolve()
        if ROOT not in candidate.parents and candidate != ROOT / "index.html":
            self.send_error(403)
            return
        if not candidate.is_file():
            self.send_error(404)
            return
        body = candidate.read_bytes()
        content_type = mimetypes.guess_type(candidate.name)[0] or "application/octet-stream"
        if content_type.startswith("text/") or content_type in {"application/javascript", "application/json"}:
            content_type += "; charset=utf-8"
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    load_local_env()
    port = int(os.getenv("PORT", "8000"))
    host = os.getenv("HOST", "127.0.0.1")
    server = ThreadingHTTPServer((host, port), SignBackHandler)
    print(f"SignBack is listening on {host}:{port}")
    print("IRIS API key:", "configured" if os.getenv("SIGN_SPEAK_API_KEY", "").strip() else "not configured")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping SignBack…")
    finally:
        server.server_close()
        POOL.shutdown(wait=False, cancel_futures=True)
