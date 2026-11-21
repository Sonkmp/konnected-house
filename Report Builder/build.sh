#!/bin/sh
# Embeds the logos into reports.src.html and writes reports.html (the published artifact)
cd "$(dirname "$0")"
python3 - <<'PY'
import base64
src = open("reports.src.html").read()
def uri(p): return "data:image/png;base64," + base64.b64encode(open(p, "rb").read()).decode()
out = src.replace("__KH_LOGO_WHITE__", uri("kh-logo-white.png")).replace("__KH_LOGO__", uri("kh-logo.png"))
open("reports.html", "w").write(out)
print("reports.html", len(out), "bytes")
PY
