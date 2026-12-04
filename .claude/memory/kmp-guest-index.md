---
name: kmp-guest-index
description: "Konnected Minds Guest Index: correct guest names, chip titles, dates, links and full YouTube descriptions for all 171 episodes; use it for any KMP name"
metadata:
  node_type: memory
  type: reference
  originSessionId: a21f56df-bfa4-4462-bc5c-82308bf6e1fd
  modified: 2026-11-17T12:04:47.507Z
---

Built 2026-11-17 from the 171 YouTube links Joseph sent (every episode on the Konnected Minds Podcast channel, 2024-01-18 to 2026-11-13).

- `KMP/Guest Index.md`: names to double-check, guests A to Z, episodes newest first (date, link, guest + chip title, length), solo videos. Also added to the Konnected Minds Vault as source "Guest Index.md" (id 3b831fd2-b196-4063-87a6-7c2fa58374d5).
- `KMP/YouTube/episodes.json`: per episode id, url, title, published, seconds, views, keywords, full description (timestamps included) and guests[{name, title, note}]. Read this for timestamps or details instead of re-fetching.
- `KMP/YouTube/guests.json`: the hand-checked names keyed by episode index (order of links.txt, newest first). Edit names here, then run `python3 build_index.py` in that folder.
- New episodes: add the link to `links.txt`, run `python3 -I fetch.py links.txt episodes.json` (reads YouTube pages directly, no yt-dlp needed), add guests to guests.json, rerun build_index.py, and replace the vault source.

- Instagram handles (2026-11-17): build_index.py reads the instagram.com links in each description (one guest → first link; two guests → links in guest order when counts match; host handles derrick.abaitey/deeabaitey skipped) into guests[].instagram, plus `YouTube/handles.json` for handles added by hand. 63 guests have one. Captions use @handle; a guest without a confirmed handle stays `@[Name]`. Never guess a handle (a wrong tag hits a stranger). Added by hand after checking each profile (Joseph confirmed, 17 Nov): @kakrabaiden, @thenanaaba, @princess_burland (Ama Burland goes by Princess Burland), @mrghanababy (Wode Maya), @charlesapoki. Still missing: Kennedy Agyapong, Dr Baffour Jan, Kingsley, Patrick (his surname is Baah Abankwa per CIB Ghana and B&FT; @patrickabankwa is unconfirmed), Dr Dan (`@[handle]` in Sun 15 / Mon reel / Wed 18). The vault copy of the index predates the handles.

**Why:** the vault's auto-captions mangle names (Ola, "Ba Bangqua", "Aloka", "Auga"), so Joseph asked for one stored source of truth he can rely on.

**How to apply:** take every guest name and chip title from the index; never ask Joseph to confirm a name the index already has. Names fixed on 2026-11-17 from it: Olusola Olaleye (was "Ola"), Patrick Baah Bankwah, David Alorka (Sat 21's David, "Financial Secrets"), Benedicta Wugah, Coach Richard Akita, Kwabena Obeng Darko. Kept as is: Paul Mante, Capt. Kofi Amoabeng, Kingsley Opoku Simpeh ("Simpeh" isn't in the description).

Related: [[konnected-minds-content-sources]], [[km-carousel-studio]]

- **Auto-add (2026-12-01):** scheduled task `kmp-new-episode-to-vault` (Fri/Sat 9 am and 7 pm, this Mac, app open) reads the channel feed, skips Shorts, adds each new full episode to the vault and appends it to links.txt / episodes.json / guests.json (names marked "to confirm") and rebuilds the index. If NotebookLM auth fails it leaves `KMP/YouTube/PENDING-VAULT.md`.
