# /// script
# requires-python = ">=3.10"
# dependencies = []
# ///
"""Writing desk: save copy to the Konnected House studio site, signed in as yourself.

Claude Code uses this on the content lead's computer to put carousel and quote card copy on the
Writing desk (https://kh-design-studio.vercel.app/desk/). It signs in with the person's own site
login, so the site's rules decide what it can do: it can only write to the desk. No admin key.

  uv run tools/desk.py login [--email you@konnectedhouse.com]   once per computer (asks for the password)
  uv run tools/desk.py whoami
  uv run tools/desk.py check <copy.json>                         validate a file, offline
  uv run tools/desk.py push <kmp|unbroken> <copy.json>           add it to the desk, or update it (same "id")
  uv run tools/desk.py list [kmp|unbroken] [--all]               what's on the desk
  uv run tools/desk.py get <kmp|unbroken> <id> [--out file.json] one item, to revise it
  uv run tools/desk.py logout

The copy file (one carousel or one quote card, with one or more versions):

  {
    "id": "2026-12-08-carousel-k3f9",          optional: leave out for a new item; to update one, start from `get`
    "updatedAt": 1796135603084,                 from `get`; a push is refused if the desk changed since (hand edits)
    "format": "carousel",                       "carousel" or "quote"
    "topic": "Money habits that keep you broke",
    "date": "2026-12-08",                       the post date
    "day": "tue",                               the pillar (mon..sun); it stays with the content
    "versions": [
      {"title": "6 money habits keeping you broke", "note": "why this angle", "caption": "...",
       "slides": [{"layout": "photo", "isCover": true, "headline": "6 money habits keeping you *broke*"},
                  {"headline": "...", "chip": {"name": "Guest", "title": "Why listen"}},
                  {"layout": "cta", "headline": "Save this for *payday*."}]}
    ]
  }

Slides carry words only; the studio adds the design. Allowed slide keys: see WORDS below.
The login (a refresh token, never the password) is kept in .secrets/desk-login.json, which git ignores.
"""
import argparse, getpass, json, os, random, re, string, sys, time
import urllib.error, urllib.parse, urllib.request

# The site's public web config (the same one every browser gets); the rules protect the data.
API_KEY = "AIzaSyDdlROfwxCRtvVSAA1ECQt54fJGJ_zw8N8"
PROJECT = "konnected-house-studio"
SITE = os.environ.get("KH_SITE", "https://kh-design-studio.vercel.app")
DOCS = f"https://firestore.googleapis.com/v1/projects/{PROJECT}/databases/(default)/documents"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGIN_FILE = os.path.join(ROOT, ".secrets", "desk-login.json")

STUDIOS = ("kmp", "unbroken")
FORMATS = ("carousel", "quote")
DAYS = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
LAYOUTS = ("photo", "split", "step", "cta")
# the words Claude writes; everything else (fonts, colours, photos) is the designer's
WORDS = ("layout", "isCover", "tag", "headline", "sub", "chip", "chip1", "tag2", "text2", "num", "badge")
ITEM_KEYS = ("id", "studio", "format", "topic", "date", "day", "label", "guest", "versions", "updatedAt")
VERSION_KEYS = ("title", "note", "caption", "slides")

try: sys.stdout.reconfigure(encoding="utf-8")
except Exception: pass


class DeskError(Exception):
    pass


# ---------- checking a copy file ----------
def check_item(item):
    """Returns a list of problems; empty means the file is good to push."""
    bad = []
    if not isinstance(item, dict): return ["The file must hold one JSON object (one carousel or one quote card)."]
    extra = [k for k in item if k not in ITEM_KEYS]
    if extra: bad.append(f"Unknown fields: {', '.join(extra)}. Allowed: {', '.join(ITEM_KEYS)}.")
    if item.get("format") not in FORMATS: bad.append('"format" must be "carousel" or "quote".')
    if not str(item.get("topic", "")).strip(): bad.append('"topic" is missing (the working title shown on the desk).')
    if not re.fullmatch(r"\d{4}-\d\d-\d\d", str(item.get("date", ""))): bad.append('"date" must look like 2026-12-08.')
    if item.get("day") not in DAYS: bad.append(f'"day" (the pillar) must be one of {", ".join(DAYS)}.')
    vs = item.get("versions")
    if not isinstance(vs, list) or not vs: return bad + ['"versions" must be a list with at least one version.']
    for i, v in enumerate(vs):
        name = f"Version {chr(65 + i)}"
        if not isinstance(v, dict): bad.append(f"{name} must be an object."); continue
        extra = [k for k in v if k not in VERSION_KEYS]
        if extra: bad.append(f"{name}: unknown fields {', '.join(extra)}. Allowed: {', '.join(VERSION_KEYS)}.")
        slides = v.get("slides")
        if not isinstance(slides, list) or not slides: bad.append(f"{name}: needs at least one slide."); continue
        if item.get("format") == "quote" and len(slides) != 1: bad.append(f"{name}: a quote card has exactly one slide.")
        for j, s in enumerate(slides):
            where = f"{name}, slide {j + 1}"
            if not isinstance(s, dict): bad.append(f"{where} must be an object."); continue
            style = [k for k in s if k not in WORDS]
            if style: bad.append(f"{where}: {', '.join(style)} not allowed. Words only ({', '.join(WORDS)}); the studio does the design.")
            if s.get("layout", "photo") not in LAYOUTS: bad.append(f"{where}: layout must be one of {', '.join(LAYOUTS)}.")
            if not any(str(s.get(k, "")).strip() for k in ("headline", "text2")): bad.append(f"{where}: has no headline.")
            for c in ("chip", "chip1"):
                if c in s and not (isinstance(s[c], dict) and set(s[c]) <= {"name", "title"}):
                    bad.append(f'{where}: "{c}" must be {{"name": ..., "title": ...}}.')
    return bad


# ---------- Firestore values ----------
def enc(v):
    if v is None: return {"nullValue": None}
    if isinstance(v, bool): return {"booleanValue": v}
    if isinstance(v, int): return {"integerValue": str(v)}
    if isinstance(v, float): return {"doubleValue": v}
    if isinstance(v, str): return {"stringValue": v}
    if isinstance(v, list): return {"arrayValue": {"values": [enc(x) for x in v]}}
    if isinstance(v, dict): return {"mapValue": {"fields": {k: enc(x) for k, x in v.items()}}}
    raise DeskError(f"Can't save a value of type {type(v).__name__}.")

def dec(v):
    (t, x), = v.items()
    if t == "nullValue": return None
    if t == "integerValue": return int(x)
    if t == "arrayValue": return [dec(y) for y in x.get("values", [])]
    if t == "mapValue": return {k: dec(y) for k, y in x.get("fields", {}).items()}
    return x

def doc_out(d):
    return {"id": d["name"].rsplit("/", 1)[-1], **{k: dec(v) for k, v in d.get("fields", {}).items()}}


# ---------- signing in ----------
def http(method, url, body=None, token=None, form=False):
    data = None
    headers = {}
    if body is not None:
        data = urllib.parse.urlencode(body).encode() if form else json.dumps(body).encode()
        headers["Content-Type"] = "application/x-www-form-urlencoded" if form else "application/json"
    if token: headers["Authorization"] = "Bearer " + token
    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try: msg = json.loads(e.read()).get("error", {})
        except Exception: msg = {}
        text = msg.get("message") if isinstance(msg, dict) else str(msg)
        if e.code == 404: return None
        raise DeskError(explain(e.code, text or str(e)))
    except urllib.error.URLError as e:
        raise DeskError(f"No connection to the site ({e.reason}). Check the internet and try again.")

def explain(code, text):
    if "INVALID_LOGIN_CREDENTIALS" in text or "INVALID_PASSWORD" in text or "EMAIL_NOT_FOUND" in text:
        return "That email and password don't match a studio login. Use the same login as the website."
    if "TOO_MANY_ATTEMPTS" in text: return "Too many tries. Wait a few minutes, then log in again."
    if "TOKEN_EXPIRED" in text or "INVALID_REFRESH_TOKEN" in text or "USER_DISABLED" in text:
        return "The saved login has expired. Run: uv run tools/desk.py login"
    if code == 403 or "PERMISSION_DENIED" in text:
        return "The site's rules don't allow that for this login. Only the content lead and admins can use the desk (and the desk rules must be deployed)."
    return f"The site said: {text} ({code})"

def login(email=None):
    email = (email or input("Studio login email: ")).strip().lower()
    password = getpass.getpass("Password (not shown): ")
    r = http("POST", f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={API_KEY}",
             {"email": email, "password": password, "returnSecureToken": True})
    os.makedirs(os.path.dirname(LOGIN_FILE), exist_ok=True)
    with open(LOGIN_FILE, "w", encoding="utf-8") as f:
        json.dump({"email": r["email"], "uid": r["localId"], "refreshToken": r["refreshToken"]}, f)
    try: os.chmod(LOGIN_FILE, 0o600)
    except OSError: pass
    print(f"Signed in as {r['email']}. Claude can now use the Writing desk on this computer.")

def session():
    if not os.path.exists(LOGIN_FILE):
        raise DeskError("Not signed in on this computer. In a terminal, run: uv run tools/desk.py login")
    with open(LOGIN_FILE, encoding="utf-8") as f: saved = json.load(f)
    r = http("POST", f"https://securetoken.googleapis.com/v1/token?key={API_KEY}",
             {"grant_type": "refresh_token", "refresh_token": saved["refreshToken"]}, form=True)
    if r.get("refresh_token") and r["refresh_token"] != saved["refreshToken"]:
        saved["refreshToken"] = r["refresh_token"]
        with open(LOGIN_FILE, "w", encoding="utf-8") as f: json.dump(saved, f)
    return saved["email"], r["id_token"]


# ---------- the desk ----------
def desk_url(studio, id=None):
    return f"{SITE}/desk/#{studio}" + (f"/{urllib.parse.quote(id)}" if id else "")

def get_item(studio, id, token):
    d = http("GET", f"{DOCS}/studios/{studio}/desk/{urllib.parse.quote(id)}", token=token)
    return doc_out(d) if d else None

def push(studio, item):
    problems = check_item(item)
    if problems: raise DeskError("The copy file isn't ready:\n  - " + "\n  - ".join(problems))
    email, token = session()
    item = dict(item); item.pop("studio", None)
    id = item.pop("id", None)
    now = int(time.time() * 1000)
    old = get_item(studio, id, token) if id else None
    if id and not old: raise DeskError(f'No desk item "{id}" in {studio}. Leave "id" out to add a new one.')
    # Harrison can fix words by hand on the desk: never push an older copy over his edits
    if old and item.get("updatedAt") != old.get("updatedAt"):
        who = old.get("updatedBy") or old.get("by") or "someone"
        raise DeskError(f'"{id}" changed on the desk since this file was fetched (last saved by {who}). '
                        f'Fetch it again with: uv run tools/desk.py get {studio} {id} --out <file.json>, make your change in that file, then push it.')
    item.pop("updatedAt", None)
    if old and old.get("status") == "approved":
        raise DeskError(f'"{id}" was already approved and sent to the studio. Changes now go through comments on the design, or push it as a new item without "id".')
    if not id:
        id = f'{item["date"]}-{item["format"]}-' + "".join(random.choices(string.ascii_lowercase + string.digits, k=4))
    data = {"label": "", "guest": "", **item, "status": "writing", "by": (old or {}).get("by", email),
            "createdAt": (old or {}).get("createdAt", now), "updatedAt": now, "updatedBy": email}
    http("PATCH", f"{DOCS}/studios/{studio}/desk/{urllib.parse.quote(id)}", {"fields": {k: enc(v) for k, v in data.items()}}, token=token)
    n = len(item["versions"])
    print(f'{"Updated" if old else "Added"} "{item["topic"]}" ({n} version{"s" if n != 1 else ""}) on the {studio.upper()} desk.')
    print(f"ID:   {id}")
    print(f"Open: {desk_url(studio, id)}")

def list_items(studios, show_all):
    _, token = session()
    for st in studios:
        r = http("GET", f"{DOCS}/studios/{st}/desk?pageSize=300", token=token) or {}
        rows = [doc_out(d) for d in r.get("documents", [])]
        if not show_all: rows = [x for x in rows if x.get("status", "writing") == "writing"]
        rows.sort(key=lambda x: (x.get("date", ""), x.get("id")))
        print(f"{st.upper()} desk: {len(rows)} item{'s' if len(rows) != 1 else ''}{'' if show_all else ' waiting'}")
        for x in rows:
            n = len(x.get("versions") or [])
            extra = f'  [{x.get("status")}' + (f', version {chr(65 + x["chosen"])} → {x.get("postId")}' if x.get("status") == "approved" else "") + "]" if show_all else ""
            print(f'  {x["id"]}  {x.get("date", "")}  {x.get("format", "")}  {n}v  {x.get("topic", "")}{extra}')

def main(argv=None):
    ap = argparse.ArgumentParser(prog="desk.py", description="Put copy on the Konnected House Writing desk.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("login"); p.add_argument("--email")
    sub.add_parser("logout"); sub.add_parser("whoami")
    p = sub.add_parser("check"); p.add_argument("file")
    p = sub.add_parser("push"); p.add_argument("studio", choices=STUDIOS); p.add_argument("file")
    p = sub.add_parser("list"); p.add_argument("studio", nargs="?", choices=STUDIOS); p.add_argument("--all", action="store_true")
    p = sub.add_parser("get"); p.add_argument("studio", choices=STUDIOS); p.add_argument("id"); p.add_argument("--out")
    a = ap.parse_args(argv)
    try:
        if a.cmd == "login": login(a.email)
        elif a.cmd == "logout":
            if os.path.exists(LOGIN_FILE): os.remove(LOGIN_FILE)
            print("Signed out on this computer.")
        elif a.cmd == "whoami": print(f"Signed in as {session()[0]}.")
        elif a.cmd == "check":
            with open(a.file, encoding="utf-8") as f: problems = check_item(json.load(f))
            if problems: print("Not ready:\n  - " + "\n  - ".join(problems)); return 1
            print("Looks good. Push it with: uv run tools/desk.py push <kmp|unbroken> " + a.file)
        elif a.cmd == "push":
            with open(a.file, encoding="utf-8") as f: push(a.studio, json.load(f))
        elif a.cmd == "list": list_items([a.studio] if a.studio else STUDIOS, a.all)
        elif a.cmd == "get":
            x = get_item(a.studio, a.id, session()[1])
            if not x: raise DeskError(f'No desk item "{a.id}" in {a.studio}.')
            # updatedAt stays: push uses it to make sure nobody changed the item in between
            for k in ("status", "chosen", "postId", "by", "createdAt", "updatedBy", "approvedAt", "approvedBy"): x.pop(k, None)
            text = json.dumps(x, ensure_ascii=False, indent=2)
            if a.out:
                with open(a.out, "w", encoding="utf-8") as f: f.write(text + "\n")
                print(f"Saved to {a.out}. Edit it, then: uv run tools/desk.py push {a.studio} {a.out}")
            else: print(text)
    except DeskError as e:
        print(e, file=sys.stderr); return 1
    except json.JSONDecodeError as e:
        print(f"That file isn't valid JSON: {e}", file=sys.stderr); return 1
    return 0

if __name__ == "__main__":
    sys.exit(main())
