# /// script
# requires-python = ">=3.10"
# dependencies = []
# ///
"""Content hub (formerly the Writing desk): save copy to the Konnected House studio site, signed in as yourself.

Claude Code uses this on the content lead's computer to put carousel and quote card copy on the
Content hub (https://kh-design-studio.vercel.app/desk/). Everything new lands there first; Joseph or
Harrison reads, copies and approves it, and only approving makes the design draft in the studio.
It signs in with the person's own site login, so the site's rules decide what it can do: it can
only write to the hub. No admin key. (On Joseph's Mac the content heads use the admin key instead:
`node konnected-house-studio/tools/kh-admin.mjs desk <kmp|unbroken> <copy.json>`, same checks.)

  uv run tools/desk.py login [--email you@konnectedhouse.com]   once per computer (asks for the password)
  uv run tools/desk.py whoami
  uv run tools/desk.py check <copy.json>                         validate a file, offline
  uv run tools/desk.py push <kmp|unbroken> <copy.json> [--by <name>]  add it to the hub, or update it (same "id");
                                                                  --by names the writer (e.g. kmp-content-head)
  uv run tools/desk.py list [kmp|unbroken] [--all]               what's on the hub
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
Fun layouts (same fields as the studio's inspector):
  quiz    True or false. "quiz": "title" (topic in headline) | leave out = a question (tag "Question 1",
          headline = the statement) | "answers" (the comment ask). "optA"/"optB" rename the options
          (e.g. "Myth"/"Fact"); the first slide that has them sets them for the post.
  trivia  Quiz game. "mc": "title" (tag + tag2 = series name, headline = topic) | leave out = a question
          (headline, "opts" = up to 4 options one per line, "ans" = "A".."D", badge = points) |
          "answers" | "reveal" | "score" ("opts" = bands like "8-10: Soulmates"). "design": "panel" |
          "speech" | "tilt" (leave out for quiz bubbles).
  dodont  tag = the Don't word, headline = the Don't line, tag2 = the Do word, text2 = the Do line.
  paper   tag at the top, headline, sub = paragraph, chip = name/title at the bottom, badge in the
          corner circle. "design": "scallop" (leave out for spiral holes).
  chat    headline = one "Name: message" per line (first name on the left), tag = chat name, sub = time
          line. "design": "lock" = lock screen (tag = time, sub = date, each line a notification).
  cta     headline = the ask, sub. "design": "youtube" (tag = exact video title, tag2 = line under it,
          num = length) | "subscribe" (tag = channel, tag2 = numbers) | "follow" / "tiktok" (tag = name,
          handle, tag2 = stats, text2 = bio). Leave design out for the plain closing slide.
"design" is the only look a copy file may set, and only on those layouts (it decides what the words mean).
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
LAYOUTS = ("photo", "split", "step", "quiz", "trivia", "dodont", "paper", "chat", "cta")
# the words Claude writes; everything else (fonts, colours, photos) is the designer's.
# Keep in step with KH_WORDS in konnected-house-studio/tools/port.py (what the hub and the draft carry).
WORDS = ("layout", "isCover", "tag", "headline", "sub", "chip", "chip1", "tag2", "text2", "num", "badge",
         "handle", "quiz", "optA", "optB", "mc", "opts", "ans", "design")
# quote cards keep the original words only
QUOTE_WORDS = ("layout", "isCover", "tag", "headline", "sub", "chip", "chip1", "tag2", "text2", "num", "badge")
# fields that belong to one layout only
ONLY_ON = {"quiz": "quiz", "optA": "quiz", "optB": "quiz", "mc": "trivia", "opts": "trivia", "ans": "trivia"}
KINDS = {"quiz": ("title", "answers"), "mc": ("title", "answers", "reveal", "score")}
# "design" picks the mock-up / shape on these layouts; on every other layout the look is the designer's
DESIGNS = {"trivia": ("panel", "speech", "tilt"), "paper": ("scallop",), "chat": ("lock",),
           "cta": ("youtube", "subscribe", "follow", "tiktok")}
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
    if not str(item.get("topic", "")).strip(): bad.append('"topic" is missing (the working title shown on the hub).')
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
            bad += check_slide(s, where, item.get("format") == "quote")
    return bad


def check_slide(s, where, quote=False):
    bad, allowed = [], QUOTE_WORDS if quote else WORDS
    style = [k for k in s if k not in allowed]
    if style: bad.append(f"{where}: {', '.join(style)} not allowed. Words only ({', '.join(allowed)}); the studio does the design.")
    L = s.get("layout", "photo")
    if L not in LAYOUTS: return bad + [f"{where}: layout must be one of {', '.join(LAYOUTS)}."]
    for k, v in s.items():
        if k in ("chip", "chip1", "isCover") or (k == "num" and isinstance(v, int) and not isinstance(v, bool)): continue
        if not isinstance(v, str): bad.append(f'{where}: "{k}" must be text.')
    if "isCover" in s and not isinstance(s["isCover"], bool): bad.append(f'{where}: "isCover" must be true or false.')
    for k, lay in ONLY_ON.items():
        if k in s and L != lay: bad.append(f'{where}: "{k}" only goes on a "{lay}" slide.')
    for k, ok in KINDS.items():
        if s.get(k) and s[k] not in ok: bad.append(f'{where}: "{k}" must be one of {", ".join(ok)} (or left out for a question).')
    if "design" in s:
        ok = DESIGNS.get(L)
        if not ok: bad.append(f'{where}: "design" is the designer\'s choice on a "{L}" slide. Leave it out.')
        elif s["design"] not in ok: bad.append(f'{where}: "design" on a "{L}" slide must be one of {", ".join(ok)} (or left out).')
    text = lambda k: str(s.get(k) or "").strip()
    kind = s.get("quiz") if L == "quiz" else s.get("mc") if L == "trivia" else None
    if L == "trivia" and isinstance(s.get("opts"), str):
        opts = [x for x in (y.strip() for y in s["opts"].split("\n")) if x]
        if not kind and len(opts) > 4: bad.append(f"{where}: a question has up to 4 options (one per line).")
        if not kind and len(opts) < 2: bad.append(f'{where}: a question needs "opts", 2 to 4 options, one per line.')
        if s.get("ans") and ("ABCD".find(s["ans"]) < 0 or "ABCD".find(s["ans"]) >= len(opts)):
            bad.append(f'{where}: "ans" must be the letter of one of its options (A to {"ABCD"[max(0, min(len(opts), 4) - 1)]}).')
        if kind == "score" and not opts: bad.append(f'{where}: a score guide needs "opts", one band per line ("8-10: Soulmates").')
    elif L == "trivia" and not kind: bad.append(f'{where}: a question needs "opts", 2 to 4 options, one per line.')
    if s.get("ans") and kind: bad.append(f'{where}: "ans" only goes on a question slide.')
    if L == "dodont":
        if not text("headline"): bad.append(f"{where}: a Do & Don't slide needs the Don't line (headline).")
        if not text("text2"): bad.append(f"{where}: a Do & Don't slide needs the Do line (text2).")
    elif L == "chat":
        lines = [x for x in text("headline").split("\n") if x.strip()]
        if not lines: bad.append(f'{where}: a chat needs messages in "headline", one "Name: message" per line.')
        elif ":" not in lines[0]: bad.append(f'{where}: the first chat line must start with who says it ("Her: …").')
    elif L == "quiz" and kind in ("title", "answers"): pass   # drawn from the options and the question slides
    elif L == "trivia" and kind: 
        if kind == "title" and not (text("tag") or text("tag2") or text("headline")): bad.append(f"{where}: the title needs the series name (tag + tag2) or a topic (headline).")
    elif not any(text(k) for k in ("headline", "text2")): bad.append(f"{where}: has no headline.")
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
        return "The site's rules don't allow that for this login. Only the content lead and admins can use the Content hub."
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
    print(f"Signed in as {r['email']}. Claude can now use the Content hub on this computer.")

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

def push(studio, item, by=None):
    problems = check_item(item)
    if problems: raise DeskError("The copy file isn't ready:\n  - " + "\n  - ".join(problems))
    email, token = session()
    item = dict(item); item.pop("studio", None)
    id = item.pop("id", None)
    now = int(time.time() * 1000)
    old = get_item(studio, id, token) if id else None
    if id and not old: raise DeskError(f'No hub item "{id}" in {studio}. Leave "id" out to add a new one.')
    # Harrison can fix words by hand on the desk: never push an older copy over his edits
    if old and item.get("updatedAt") != old.get("updatedAt"):
        who = old.get("updatedBy") or old.get("by") or "someone"
        raise DeskError(f'"{id}" changed on the hub since this file was fetched (last saved by {who}). '
                        f'Fetch it again with: uv run tools/desk.py get {studio} {id} --out <file.json>, make your change in that file, then push it.')
    item.pop("updatedAt", None)
    if old and old.get("status") == "approved":
        raise DeskError(f'"{id}" was already approved and sent to the studio. Changes now go through comments on the design, or push it as a new item without "id".')
    if not id:
        id = f'{item["date"]}-{item["format"]}-' + "".join(random.choices(string.ascii_lowercase + string.digits, k=4))
    data = {"label": "", "guest": "", **item, "status": "writing", "by": (old or {}).get("by", by or email),
            "createdAt": (old or {}).get("createdAt", now), "updatedAt": now, "updatedBy": email}
    http("PATCH", f"{DOCS}/studios/{studio}/desk/{urllib.parse.quote(id)}", {"fields": {k: enc(v) for k, v in data.items()}}, token=token)
    n = len(item["versions"])
    print(f'{"Updated" if old else "Added"} "{item["topic"]}" ({n} version{"s" if n != 1 else ""}) on the {studio.upper()} Content hub.')
    print(f"ID:   {id}")
    print(f"Open: {desk_url(studio, id)}")

def list_items(studios, show_all):
    _, token = session()
    for st in studios:
        r = http("GET", f"{DOCS}/studios/{st}/desk?pageSize=300", token=token) or {}
        rows = [doc_out(d) for d in r.get("documents", [])]
        if not show_all: rows = [x for x in rows if x.get("status", "writing") == "writing"]
        rows.sort(key=lambda x: (x.get("date", ""), x.get("id")))
        print(f"{st.upper()} Content hub: {len(rows)} item{'s' if len(rows) != 1 else ''}{'' if show_all else ' waiting'}")
        for x in rows:
            n = len(x.get("versions") or [])
            extra = f'  [{x.get("status")}' + (f', version {chr(65 + x["chosen"])} → {x.get("postId")}' if x.get("status") == "approved" else "") + "]" if show_all else ""
            print(f'  {x["id"]}  {x.get("date", "")}  {x.get("format", "")}  {n}v  {x.get("topic", "")}{extra}')

def main(argv=None):
    ap = argparse.ArgumentParser(prog="desk.py", description="Put copy on the Konnected House Content hub.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("login"); p.add_argument("--email")
    sub.add_parser("logout"); sub.add_parser("whoami")
    p = sub.add_parser("check"); p.add_argument("file")
    p = sub.add_parser("push"); p.add_argument("studio", choices=STUDIOS); p.add_argument("file"); p.add_argument("--by")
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
            with open(a.file, encoding="utf-8") as f: push(a.studio, json.load(f), a.by)
        elif a.cmd == "list": list_items([a.studio] if a.studio else STUDIOS, a.all)
        elif a.cmd == "get":
            x = get_item(a.studio, a.id, session()[1])
            if not x: raise DeskError(f'No hub item "{a.id}" in {a.studio}.')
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
