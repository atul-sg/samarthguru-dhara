#!/usr/bin/env python3
"""Keeps a copy of WordPress's pictures on this server, which Caddy serves first (main-site.caddy, @mirrored).

Hostinger sees all visitors of the main site as one address, ours, and refuses pictures ("429 too many requests") when many
are asked for at once (seen 2027-01-01). Reads the list of the media library from /wp-json/ and fetches, slowly, what is
missing or was changed; what was deleted in WordPress is deleted here too. A picture that is not here yet still comes from
WordPress. Run every 30 minutes by mirror-uploads.timer.
"""
import http.client, json, os, re, socket, ssl, sys, tempfile, time
from urllib.parse import quote, unquote, urlsplit

HOST = "samarthgurudhara.org"
ADDRESS = os.environ.get("WP_ADDRESS", "145.79.211.163")  # WordPress's hosting; the name itself leads to this server
ROOT = os.path.realpath(os.environ.get("MIRROR_ROOT", "/var/cache/wp-uploads"))
PAUSE = float(os.environ.get("MIRROR_PAUSE", "0.4"))
LIMIT = int(os.environ.get("MIRROR_LIMIT", "0"))  # for a trial: this many downloads at most
STATE = os.path.join(ROOT, "state.json")  # path -> when the picture was last changed in WordPress
PICTURE = re.compile(r"^/wp-content/uploads/[^\x00]+\.(jpe?g|png|webp|gif|avif)$", re.I)
TLS = ssl.create_default_context()


class Direct(http.client.HTTPSConnection):
    def connect(self):
        self.sock = TLS.wrap_socket(socket.create_connection((ADDRESS, 443), self.timeout), server_hostname=HOST)


conn = None


def get(path):
    global conn
    for attempt in range(4):
        try:
            conn = conn or Direct(HOST, timeout=30)
            conn.request("GET", path, headers={"User-Agent": "samarthguru-dhara-mirror/1.0"})
            res = conn.getresponse()
            body = res.read()
            if res.status != 429 and res.status < 500:
                return res, body
            wait = 30 * (attempt + 1)
        except (OSError, http.client.HTTPException):
            conn, wait = None, 5 * (attempt + 1)
        time.sleep(wait)
    raise RuntimeError(f"WordPress does not answer for {path}")


def wanted():
    files, page, pages = {}, 1, 1
    while page <= pages:
        res, body = get(f"/wp-json/wp/v2/media?per_page=100&page={page}&_fields=source_url,modified_gmt,media_details")
        if res.status != 200:
            raise RuntimeError(f"media list: {res.status}")
        pages = int(res.headers.get("X-WP-TotalPages") or 1)
        for item in json.loads(body):
            details = item.get("media_details") or {}
            sizes = details.get("sizes") or {}
            urls = [item.get("source_url")] + [s.get("source_url") for s in (sizes.values() if isinstance(sizes, dict) else [])]
            for url in filter(None, urls):
                path = unquote(urlsplit(url).path)
                if PICTURE.match(path) and ".." not in path:
                    files[path] = item.get("modified_gmt") or ""
        page += 1
    return files


def main():
    os.makedirs(ROOT, exist_ok=True)
    try:
        with open(STATE) as f:
            have = json.load(f)
    except (OSError, ValueError):
        have = {}
    want, new, failed, gone = wanted(), 0, 0, 0

    def save():
        with open(STATE + ".new", "w") as f:
            json.dump(have, f)
        os.replace(STATE + ".new", STATE)

    for path, changed in want.items():
        target = ROOT + path
        if have.get(path) == changed and os.path.exists(target):
            continue
        if LIMIT and new >= LIMIT:
            break
        res, body = get(quote(path))
        if res.status == 200 and (res.headers.get("Content-Type") or "").startswith("image/") and body:
            os.makedirs(os.path.dirname(target), exist_ok=True)
            fd, tmp = tempfile.mkstemp(dir=os.path.dirname(target))
            with os.fdopen(fd, "wb") as f:
                f.write(body)
            os.chmod(tmp, 0o644)
            os.replace(tmp, target)
            have[path] = changed
            new += 1
            if new % 50 == 0:
                save()
        else:
            failed += 1
        time.sleep(PAUSE)

    # A list that is suddenly much shorter is a fault, not a clean-up.
    if len(want) >= len(have) / 2:
        for path in [p for p in have if p not in want]:
            if os.path.exists(ROOT + path):
                os.remove(ROOT + path)
            del have[path]
            gone += 1
    save()
    print(f"{len(want)} pictures in WordPress, {len(have)} here: {new} fetched, {failed} not available, {gone} removed")


if __name__ == "__main__":
    try:
        main()
    except RuntimeError as e:
        sys.exit(str(e))
