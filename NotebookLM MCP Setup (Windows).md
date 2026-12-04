# Connect NotebookLM to Claude (Windows): plug-and-play guide

**How to use this:** open Claude Code on the Windows PC (the Claude desktop app's Code tab or the terminal), paste this whole file in, and say *"Set this up for me."*
Claude does all the technical steps. **Your only job is step 5: sign in with your own Google account** (the one that has your NotebookLM notebooks) in the browser window that opens.

On a Mac, use `NotebookLM MCP Setup.md` instead.

---

## Read this first

- **NotebookLM has no official MCP or API.** This setup uses a free, open-source community project from GitHub:
  **https://github.com/jacob-bd/gemini-notebook-mcp-cli** (by Jacob Ben-David, MIT licence).
  On PyPI it is called **`notebooklm-mcp-cli`**. It supports Windows, Mac and Linux.
- It works by signing in to NotebookLM through your browser and saving that login on your PC. Claude then uses your NotebookLM the way you would in the browser.
- Because it isn't official, a Google update can sometimes break it for a while. Updating the tool (see the table at the end) usually fixes it.
- Everything stays on your own PC and your own Google account.

---

## For Claude: what to set up

| Item | Value |
|---|---|
| Source | https://github.com/jacob-bd/gemini-notebook-mcp-cli |
| Package | `notebooklm-mcp-cli`, installed with `uv tool install`, pinned to Python 3.12 |
| Commands it installs | `nlm.exe` (CLI, used for login and checks) and `notebooklm-mcp.exe` (the MCP server) |
| Install location | `%USERPROFILE%\.local\bin\` |
| MCP server name in Claude Code | `gemini-notebook-mcp` (tools show up as `mcp__gemini-notebook-mcp__…`) |
| Scope | user (works in every folder) |
| Transport | stdio, command = full path to `notebooklm-mcp.exe`, no args, no env |
| Login storage | `protected` (Windows Credential Manager) |
| Login data folder | `%USERPROFILE%\.notebooklm-mcp-cli\` |
| Browser for sign-in | Google Chrome, or Microsoft Edge if Chrome is not installed |

Notes for Claude:
- The commands below are **PowerShell**. If your shell is Git Bash, run each one as `powershell -NoProfile -Command "<command>"`, or use the Git Bash form `~/.local/bin/nlm.exe`.
- Pin Python 3.12 (`--python 3.12`). The tool's own code warns about a folder-creation bug on Python 3.14 + Windows.
- Do the steps in order. Check each result and only move on when it works. Never type the user's Google password; the user signs in themselves in step 5.

---

## Step 1: install `uv` (skip if `uv --version` already works)

`uv` is the installer for Python tools. Official install from Astral, in PowerShell:

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

Then use the full path `$env:USERPROFILE\.local\bin\uv.exe`, or open a new terminal so it is on the PATH.

## Step 2: check for a browser

Chrome is best, but Edge (built into Windows) also works.

```powershell
Test-Path "C:\Program Files\Google\Chrome\Application\chrome.exe"
Test-Path "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
Test-Path "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
```

If all three are `False`, stop and ask the user to install Chrome from https://www.google.com/chrome/.

## Step 3: install the NotebookLM tool

```powershell
& "$env:USERPROFILE\.local\bin\uv.exe" tool install --python 3.12 notebooklm-mcp-cli
```

`uv` downloads Python 3.12 by itself if it is missing. Check it worked:

```powershell
& "$env:USERPROFILE\.local\bin\nlm.exe" --version
```

Optional, so `nlm` works in any new terminal:

```powershell
& "$env:USERPROFILE\.local\bin\uv.exe" tool update-shell
```

## Step 4: link it to Claude Code

Use the full path to the `.exe`:

```powershell
claude mcp add --scope user gemini-notebook-mcp -- "$env:USERPROFILE\.local\bin\notebooklm-mcp.exe"
```

If the `claude` command is not found, the tool can do it itself:

```powershell
& "$env:USERPROFILE\.local\bin\nlm.exe" setup add claude-code
```

If both fail, add it by hand to `%USERPROFILE%\.claude.json`. Back the file up first, then merge this into the top-level `"mcpServers"` object (create it if missing; leave everything else in the file as it is). Replace `USERNAME` with the real Windows user folder name (`echo $env:USERPROFILE`). In JSON, every backslash must be doubled:

```json
"gemini-notebook-mcp": {
  "type": "stdio",
  "command": "C:\\Users\\USERNAME\\.local\\bin\\notebooklm-mcp.exe",
  "args": [],
  "env": {}
}
```

Optional: to use NotebookLM in the Claude desktop **chat** as well (not only Claude Code):

```powershell
& "$env:USERPROFILE\.local\bin\nlm.exe" setup add claude-desktop
```

## Step 5: sign in with your Google account (you do this part)

Claude runs this in the terminal:

```powershell
& "$env:USERPROFILE\.local\bin\nlm.exe" login --storage protected
```

A Chrome (or Edge) window opens.

1. **Sign in with your own Google account**, the one that has your NotebookLM notebooks.
2. Wait until NotebookLM has fully loaded.
3. The terminal will say the login was saved, and you can close the window.
4. If Windows Security or the firewall asks about access, click **Allow**.

Claude then checks the login:

```powershell
& "$env:USERPROFILE\.local\bin\nlm.exe" login --check
& "$env:USERPROFILE\.local\bin\nlm.exe" doctor
```

`doctor` should show **your** email next to `Account:`, plus `Storage mode: protected` and `Cookies: present`. If it shows a different account, see "Wrong Google account" below.

## Step 6: test it

```powershell
& "$env:USERPROFILE\.local\bin\nlm.exe" notebook list
```

Your notebooks should be listed. Show the user the list and ask them to confirm these are their notebooks.

Then **fully close the Claude app** (also from the system tray, next to the clock) and reopen it, or start a new session, so it loads NotebookLM. In the new session, ask: *"List my NotebookLM notebooks."* Claude should use `mcp__gemini-notebook-mcp__notebook_list` and show the same list.

---

## Step 7 (Konnected House only): sign in to the Writing desk

For anyone at Konnected House who puts copy on the Content hub (the content lead, or Joseph when the content heads run on this PC), with the `konnected-house` repo cloned. This lets Claude put copy on the studio site's Content hub using your own studio login (no admin keys). Use your own email below: Harrison `newton@konnectedhouse.com`, Joseph `joseph@konnectedhouse.com`.

You run this yourself, in a terminal opened in the `konnected-house` folder (Claude can't type your password, and must never be given it):

```powershell
& "$env:USERPROFILE\.local\bin\uv.exe" run tools/desk.py login --email newton@konnectedhouse.com
```

Type your studio password (the one for the website) when asked; it isn't shown as you type. It should say `Signed in as` and your email. Claude then checks with:

```powershell
& "$env:USERPROFILE\.local\bin\uv.exe" run tools/desk.py whoami
```

---

## If something goes wrong

In the commands below, `nlm` means `& "$env:USERPROFILE\.local\bin\nlm.exe"` if `nlm` on its own is not found.

| Problem | Fix |
|---|---|
| "Authentication error" or login expired | Run `nlm login` and sign in again. Google logins expire now and then; this is normal. |
| Wrong Google account | `nlm login --clear --force --storage protected`, then sign in with the right account |
| Server "failed to connect" in Claude | Check the step 4 path ends in `notebooklm-mcp.exe` and the file exists. Run `nlm doctor`. Fully close and reopen the app. |
| `Access is denied` / folder permission error | Reinstall pinned to Python 3.12: `uv tool install --force --python 3.12 notebooklm-mcp-cli`. If it remains, the tool's error message gives an `icacls` command to fix the folder rights. |
| Browser window doesn't open | Close all Chrome windows and try again, or install Chrome. Make sure you're signed in to Windows directly, not through Remote Desktop/SSH (Credential Manager won't work there). |
| Worked before, suddenly broken | Update it: `uv tool upgrade notebooklm-mcp-cli`, then restart the app. If still broken, check the GitHub Issues page: https://github.com/jacob-bd/gemini-notebook-mcp-cli/issues |
| `nlm` not recognised | Use the full path above, or run `uv tool update-shell` and open a new terminal |
| More than one Google account | `nlm login --profile work` signs in a second account; switch with `nlm login switch work` |
| Using WSL (Linux inside Windows) instead | Install inside WSL like the Mac guide, and log in with `nlm login --wsl` so it opens Windows Chrome |
| Remove it all | `claude mcp remove --scope user gemini-notebook-mcp`, then `uv tool uninstall notebooklm-mcp-cli`, then delete `%USERPROFILE%\.notebooklm-mcp-cli\` |
