import json, re, sys, time, urllib.request, concurrent.futures as cf
links = [l.strip() for l in open(sys.argv[1]) if l.strip()]
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126 Safari/537.36"
def grab(url):
    vid = re.search(r"v=([\w-]{11})", url).group(1)
    for attempt in range(3):
        try:
            req = urllib.request.Request("https://www.youtube.com/watch?v=" + vid + "&hl=en", headers={"User-Agent": UA, "Accept-Language": "en-US,en"})
            html = urllib.request.urlopen(req, timeout=30).read().decode("utf8", "replace")
            m = re.search(r"ytInitialPlayerResponse\s*=\s*(\{.+?\})\s*;\s*(?:var\s|</script>)", html, re.S)
            pr = json.loads(m.group(1))
            vd, mf = pr.get("videoDetails", {}), pr.get("microformat", {}).get("playerMicroformatRenderer", {})
            return {"id": vid, "url": "https://www.youtube.com/watch?v=" + vid, "title": vd.get("title"),
                    "published": (mf.get("publishDate") or "")[:10], "seconds": int(vd.get("lengthSeconds") or 0),
                    "views": int(vd.get("viewCount") or 0), "channel": vd.get("author"), "keywords": vd.get("keywords", []),
                    "description": vd.get("shortDescription", ""), "status": pr.get("playabilityStatus", {}).get("status")}
        except Exception as e:
            err = repr(e); time.sleep(2 + attempt * 3)
    return {"id": vid, "url": url, "error": err}
with cf.ThreadPoolExecutor(4) as ex: out = list(ex.map(grab, links))
json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
bad = [o for o in out if "error" in o or not o.get("title")]
print(len(out), "fetched;", len(bad), "failed", [b["id"] for b in bad])
