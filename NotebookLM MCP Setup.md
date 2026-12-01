# Connect NotebookLM to Claude (Mac): plug-and-play guide

**How to use this:** open Claude Code (the desktop app's Code tab or the terminal), paste this whole file in, and say *"Set this up for me."*
Claude does all the technical steps. **Your only job is step 5: sign in with your own Google account** (the one that has your NotebookLM notebooks) in the Chrome window that opens.

On a Windows PC, use `NotebookLM MCP Setup (Windows).md` instead.

---

## Read this first

- **NotebookLM has no official MCP or API.** This setup uses a free, open-source community project from GitHub:
  **https://github.com/jacob-bd/gemini-notebook-mcp-cli** (by Jacob Ben-David, MIT licence).
  On PyPI it is called **`notebooklm-mcp-cli`**.
- It works by signing in to NotebookLM through Chrome and saving that login on your Mac. Claude then uses your NotebookLM the way you would in the browser.
- Because it isn't official, a Google update can sometimes break it for a while. Updating the tool (see the table at the end) usually fixes it.
- Everything stays on your own Mac and your own Google account. Nobody else's account is involved.

---

## For Claude: what to set up

| Item | Value |
|---|---|
| Source | https://github.com/jacob-bd/gemini-notebook-mcp-cli |
| Package | `notebooklm-mcp-cli`, installed with `uv tool install` |
| Commands it installs | `nlm` (CLI, used for login and checks) and `notebooklm-mcp` (the MCP server) |
| Install location | `~/.local/bin/nlm`, `~/.local/bin/notebooklm-mcp` |
| MCP server name in Claude Code | `gemini-notebook-mcp` (tools show up as `mcp__gemini-notebook-mcp__…`) |
| Scope | user (works in every folder) |
| Transport | stdio, command = full path to `notebooklm-mcp`, no args, no env |
| Login storage | `protected` (macOS Keychain) |
| Login data folder | `~/.notebooklm-mcp-cli/` |

Do the steps in order. Check each result and only move on when it works. Never type the user's Google password; the user signs in themselves in step 5.

---

## Step 1: install `uv` (skip if `uv --version` already works)

`uv` is the installer for Python tools. Official install from Astral:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Then use the full path `~/.local/bin/uv`, or open a fresh shell so it is on the PATH.

## Step 2: make sure Google Chrome is installed

The sign-in opens Chrome.

```bash
ls "/Applications/Google Chrome.app"
```

If it is missing, stop and ask the user to install Chrome from https://www.google.com/chrome/.

## Step 3: install the NotebookLM tool

```bash
~/.local/bin/uv tool install notebooklm-mcp-cli
```

Check it worked:

```bash
~/.local/bin/nlm --version
```

## Step 4: link it to Claude Code

Use the full path, because the Claude desktop app does not always see `~/.local/bin` on its PATH:

```bash
claude mcp add --scope user gemini-notebook-mcp -- "$HOME/.local/bin/notebooklm-mcp"
```

If the `claude` command is not found, the tool can do it itself:

```bash
~/.local/bin/nlm setup add claude-code
```

If both fail, add it by hand to `~/.claude.json`. Back the file up first, then merge this into the top-level `"mcpServers"` object (create it if missing; leave everything else in the file as it is). Replace `USERNAME` with the real home folder name (`echo $HOME`):

```json
"gemini-notebook-mcp": {
  "type": "stdio",
  "command": "/Users/USERNAME/.local/bin/notebooklm-mcp",
  "args": [],
  "env": {}
}
```

Optional: to use NotebookLM in the Claude desktop **chat** as well (not only Claude Code):

```bash
~/.local/bin/nlm setup add claude-desktop
```

## Step 5: sign in with your Google account (you do this part)

Claude runs this in the terminal:

```bash
~/.local/bin/nlm login --storage protected
```

A Chrome window opens.

1. **Sign in with your own Google account**, the one that has your NotebookLM notebooks.
2. Wait until NotebookLM has fully loaded.
3. The terminal will say the login was saved, and you can close the window.
4. If your Mac asks to allow Keychain access, click **Always Allow**.

Claude then checks the login:

```bash
~/.local/bin/nlm login --check
~/.local/bin/nlm doctor
```

`doctor` should show **your** email next to `Account:`, plus `Storage mode: protected` and `Cookies: present`. If it shows a different account, see "Wrong Google account" below.

## Step 6: test it

```bash
~/.local/bin/nlm notebook list
```

Your notebooks should be listed. Show the user the list and ask them to confirm these are their notebooks.

Then **fully quit and reopen the Claude app** (or start a new session) so it loads NotebookLM. In the new session, ask: *"List my NotebookLM notebooks."* Claude should use `mcp__gemini-notebook-mcp__notebook_list` and show the same list.

---

## If something goes wrong

| Problem | Fix |
|---|---|
| "Authentication error" or login expired | Run `~/.local/bin/nlm login` and sign in again. Google logins expire now and then; this is normal. |
| Wrong Google account | `~/.local/bin/nlm login --clear --force --storage protected`, then sign in with the right account |
| Server "failed to connect" in Claude | Check the step 4 path is the full path and `~/.local/bin/notebooklm-mcp` exists. Run `~/.local/bin/nlm doctor`. Restart the app. |
| Worked before, suddenly broken | Update it: `~/.local/bin/uv tool upgrade notebooklm-mcp-cli`, then restart the app. If still broken, check the GitHub Issues page: https://github.com/jacob-bd/gemini-notebook-mcp-cli/issues |
| `nlm: command not found` | Use the full path `~/.local/bin/nlm`, or add `export PATH="$HOME/.local/bin:$PATH"` to `~/.zshrc` |
| More than one Google account | `nlm login --profile work` signs in a second account; switch with `nlm login switch work` |
| Remove it all | `claude mcp remove --scope user gemini-notebook-mcp`, then `~/.local/bin/uv tool uninstall notebooklm-mcp-cli`, then delete `~/.notebooklm-mcp-cli/` |
