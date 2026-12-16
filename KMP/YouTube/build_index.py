# Rebuilds ../Guest Index.md from episodes.json (fetch.py output) and guests.json (names checked by hand).
import json, os, re
here = os.path.dirname(os.path.abspath(__file__))
eps = json.load(open(os.path.join(here, "episodes.json")))
guests = json.load(open(os.path.join(here, "guests.json")))
manual = {k: v for k, v in json.load(open(os.path.join(here, "handles.json"))).items() if not k.startswith("_")}
HOST = {"derrick.abaitey", "deeabaitey", "konnectedminds"}

def ig_links(desc):
    out = []
    for m in re.finditer(r"instagram\.com/([A-Za-z0-9_.]+)", desc):
        h = m.group(1).rstrip(".")
        if h.lower() not in HOST and h not in out: out.append(h)
    return out

for i, e in enumerate(eps):
    e["guests"] = [{"name": g[0], "title": g[1], **({"note": g[2]} if len(g) > 2 else {})} for g in guests.get(str(i), [])]
    links = ig_links(e["description"])
    # one guest: their link is the first one; two guests: links are listed in the same order as the guests
    pairs = [(e["guests"][0], links[0])] if len(e["guests"]) == 1 and links else list(zip(e["guests"], links)) if len(links) == len(e["guests"]) else []
    for g, h in pairs: g["instagram"] = h
    for g in e["guests"]:
        if "instagram" not in g and g["name"] in manual: g["instagram"] = manual[g["name"]]
json.dump(eps, open(os.path.join(here, "episodes.json"), "w"), ensure_ascii=False, indent=1)

def mins(s): return f"{s // 3600}h{s % 3600 // 60:02d}" if s >= 3600 else f"{s // 60}m"
newest = sorted(eps, key=lambda e: e["published"], reverse=True)
full = [e for e in newest if e["guests"]]
solo = [e for e in newest if not e["guests"]]
out = ["# Konnected Minds Guest Index", "",
       f"Every episode on the Konnected Minds Podcast YouTube channel, {len(eps)} videos from {min(e['published'] for e in eps)} to {max(e['published'] for e in eps)}.",
       "Names and spellings come from each video's YouTube description, which is more reliable than the vault's auto-captions.",
       "The chip title is a short description that fits a guest chip on a slide.", "",
       "Sources: `YouTube/episodes.json` holds every title, date, link and full description (with timestamps).",
       "`YouTube/guests.json` holds the checked names. To add new episodes, append links to `YouTube/links.txt`, run `python3 fetch.py links.txt episodes.json`, add their guests to `guests.json`, then run `python3 build_index.py`.", "",
       "Instagram handles come from the links in each description (or `YouTube/handles.json` for ones added by hand). Captions use `@handle`; a guest without one stays as `@[Name]` until someone finds it.", "",
       "## Names to double-check", "",
       "The descriptions spell these two ways, or a nickname is used on screen.", ""]
for e in full:
    for g in e["guests"]:
        if "note" in g: out.append(f"- **{g['name']}**: {g['note']} ({e['published']})")
out += ["", "## Guests A to Z", ""]
byname = {}
for e in full:
    for g in e["guests"]: byname.setdefault(g["name"], []).append(e)
for n in sorted(byname, key=lambda s: s.lower().replace("dr. ", "").replace("hon. ", "").replace("coach ", "").replace("capt. ", "")):
    es = byname[n]; g = next(x for x in es[0]["guests"] if x["name"] == n)
    ig = next((x["instagram"] for e in es for x in e["guests"] if x["name"] == n and x.get("instagram")), None)
    out.append(f"- **{n}**{f' (IG @{ig})' if ig else ''}, {g['title']}: " + "; ".join(f"[{e['title'].strip()}]({e['url']}) ({e['published']})" for e in es))
out += ["", "## Episodes, newest first", "", "| Date | Episode | Guest (chip title) | Length |", "| --- | --- | --- | --- |"]
for e in full:
    gs = "<br>".join(f"{g['name']} ({g['title']})" + (f" @{g['instagram']}" if g.get("instagram") else "") for g in e["guests"])
    out.append(f"| {e['published']} | [{e['title'].strip().replace('|', '/')}]({e['url']}) | {gs} | {mins(e['seconds'])} |")
out += ["", "## Solo videos and trailers (no guest)", ""]
for e in solo: out.append(f"- {e['published']}: [{e['title'].strip()}]({e['url']}) ({mins(e['seconds'])})")
open(os.path.join(here, "..", "Guest Index.md"), "w").write("\n".join(out) + "\n")
print(len(full), "guest episodes,", len(solo), "solo,", len(byname), "names")
