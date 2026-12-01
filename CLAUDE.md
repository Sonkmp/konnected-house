# Konnected House

This folder is the working base for Konnected House content: Konnected Minds Podcast (KMP), Unbroken Podcast, Derrick Abaitey (DA), plus the letterhead, report builder and media kit. It is a private repo (github.com/Sonkmp/konnected-house) shared by the team.

## Team

- **Joseph** (joseph@konnectedhouse.com): owner, admin, designer.
- **Harrison** (newton@konnectedhouse.com): content lead. Writes and approves copy.
- **Nate / Nat** (nate@konnectedhouse.com): content poster.

## Team memory

Everything Claude has learned about how we work lives in `.claude/memory/`, one fact per file. The index is loaded below; open the files that matter for the task before you start. These were written in Joseph's sessions, so "Joseph" means the owner and "I" means Claude.

When you learn a rule or fact that should stick for the whole team, add or update a file in `.claude/memory/` (same format as the others) and its line in the index, so it reaches everyone through git.

@.claude/memory/MEMORY.md

## Writing copy (Harrison's workflow)

Harrison asks for carousel or quote card copy; Claude writes it from the NotebookLM vaults and puts it on the **Writing desk** of the studio site, where he compares versions and approves one. Approving creates the draft post in the studio for Joseph to design. Details: `.claude/memory/writing-desk.md`.

1. Write as many versions as Harrison asks for (not a fixed number). Each version goes through the `carousel-writer` → `carousel-qa` agents and follows the team memory (Ghanaian English, one story per carousel, names from the guest index).
2. Save one JSON file per carousel or quote card (format in the header of `tools/desk.py`), then:
   - `uv run tools/desk.py check <file.json>`
   - `uv run tools/desk.py push <kmp|unbroken> <file.json>`, and give Harrison the link it prints.
3. Harrison fixes small things by hand on the desk (Edit). To change one yourself, always fetch it first, since his edits may be newer: `uv run tools/desk.py get <studio> <id> --out <file.json>`, edit that file, push it. If push says it changed on the desk, fetch again.

If the tool says "Not signed in", ask Harrison to run `uv run tools/desk.py login` himself in a terminal (he types his studio password there; never ask for it in chat).

## Setup on a new machine

- NotebookLM (the content vaults): `NotebookLM MCP Setup.md` (Mac) or `NotebookLM MCP Setup (Windows).md`.
- Writer and QA agents for carousels: `.claude/agents/` (and `.codex/agents/` for Codex).

## Never commit

`.secrets/` (the Firebase admin key) and anything in `.gitignore`. The website lives in its own repo, `konnected-house-studio/` (github.com/Sonkmp/konnected-house-studio).
