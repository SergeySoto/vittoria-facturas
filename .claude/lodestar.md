# lodestar — project rules

<!-- Read by lodestar at the start of every voyage. Written on the first voyage; edit by hand at will. -->

## Tickets
- Source of truth: none — each ticket is what the user describes in the chat
- How to quote one: short kebab-case name (e.g. `optimizar-logica`), also the voyage folder name

## Backlog
- Full list of tickets: none — redundancy with neighbouring work is not checked

## Tests
- Package manager: pnpm (`package-lock.json` from npm also exists — to review, do not touch without asking)
- Tests do not exist yet: the scripts below are created by a waypoint of the first voyage
- One module: `pnpm test <file>`
- Full suite (once, at landfall): `pnpm test-all`
- Where: everything runs on Windows (Node 24 in C:\Program Files\nodejs). From WSL, call Windows `pnpm`/`node.exe`; never `pnpm install` with a Linux Node (it would fetch Linux Electron)
- Until then: manual check — `pnpm start` and generate an invoice by hand

## No-go areas
- `src/icon.ico` — company logo; only edit when the user explicitly asks

## Mockups
- Tool and design rules: private HTML page (artifact) before any noticeable screen change; white, black and red
  must always be present (may change later). Logic first, UI later.

## Docs
- Where the system is explained: `README.md` (to be created at landfall)
- Language and tone: English, clear and practical

## Git
- `.claude/lodestar/`: committed
- At landfall: open a pull request on GitHub (origin) — the user confirms each time
