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

## Setup on a new machine

- NotebookLM (the content vaults): `NotebookLM MCP Setup.md` (Mac) or `NotebookLM MCP Setup (Windows).md`.
- Writer and QA agents for carousels: `.claude/agents/` (and `.codex/agents/` for Codex).

## Never commit

`.secrets/` (the Firebase admin key) and anything in `.gitignore`. The website lives in its own repo, `konnected-house-studio/` (github.com/Sonkmp/konnected-house-studio).
