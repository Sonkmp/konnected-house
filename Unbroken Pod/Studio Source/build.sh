#!/bin/sh
# Builds unbroken-studio.html (the artifact) and index.html (local test page with seed data).
cd "$(dirname "$0")"
python3 -I - <<'PY'
import base64
src=open('studio.src.html').read()
full='data:image/png;base64,'+base64.b64encode(open('ub-logo-full.png','rb').read()).decode()
mark='data:image/png;base64,'+base64.b64encode(open('ub-mark.png','rb').read()).decode()
out=src.replace('__LOGO_FULL__',full).replace('__LOGO_MARK__',mark)
open('unbroken-studio.html','w').write(out)
seed=open('seed-week.json').read()
head='<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>'
tail='<script>'+open('testkit.js').read()+'</script><script>const SEED='+seed+';setTimeout(()=>{const S=window.__studio;for(const [id,p] of Object.entries(SEED))S.state.posts.set(id,S.normPost(id,JSON.parse(JSON.stringify(p))));S.openPost(location.hash.slice(1)||"2026-11-12-thu");},300);</script></body></html>'
open('index.html','w').write(head+out+tail)
print('built', len(out))
PY
