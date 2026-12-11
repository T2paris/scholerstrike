# AGENTS.md — Scholar Strike

Instruções para qualquer agente de IA (Claude Code, Antigravity, etc.) que trabalhe neste projeto.

## Project Overview
Scholar Strike is an educational RPG game where players learn by battling enemies through AI-generated quiz questions. Correct answers power combat attacks. Gaming + AI + education in a single browser-based experience.

- **GitHub:** https://github.com/T2paris/scholerstrike
- **Deployment:** Netlify (static site, everything runs client-side)
- **Developer:** T2 (Aristides Paris) — college student at ESMAD, Politécnico do Porto, Portugal

---

## Tech Stack
- Vanilla JavaScript, HTML5, CSS3 (no frameworks, no build tools)
- **AI:** Anthropic Claude API (`/v1/messages`) for quiz generation
- **PDF parsing:** pdf.js (CDN) for study materials
- **Architecture:** MVC (models / views / controllers / services), plain `<script>` tags in `index.html`

---

## File Structure
The project lives in `scholerstrike-main/files/` in the repo.
```
files/
├── index.html          # Entry point; loads scripts in order (data → models → services → views → controllers)
├── styles.css          # All styling, pixel-art aesthetic
├── AGENTS.md           # This file
├── assets/             # ALL image files (source images, organised by type)
│   ├── battle/         # Enemy sprites: espectro_erro, golem_esquecimento, sombra_errante
│   ├── heroes/         # h1..h9.png (9 hero classes)
│   │   └── h1/         # idle/ (4 frames) and walk/ (5 frames) animation of h1
│   ├── ground/         # grass.jpg, path.jpg, water.png, water_0..5.png, water_frames/ (40 frames)
│   ├── houses/         # house_blue, house_caramel, house_lightblue
│   ├── trees/          # tree images
│   ├── portal/         # portal_longe/ and portal_teleportando/ animation frames
│   └── New folder/     # unsorted images — TODO: sort into the folders above and rename
├── data/               # Generated JS files with base64 images (assets.js, grass.js, water.js, path.js, trees.js, houses.js, portal.js)
├── models/             # GameState.js, WorldModel.js, BattleModel.js
├── views/              # MapView.js, PortalFx.js, HudView.js, DialogueView.js, BattleView.js
├── controllers/        # AuthController, InputController, GameController, CharacterController, BattleController
├── services/           # TextureLoader.js, ApiService.js, StudyFileService.js
└── tools/              # Node scripts that generate data/*.js from assets/ (inject_houses/portal/trees/water.js)
```

### Where images go
- New images go in `files/assets/<type>/`. Do **not** create image folders elsewhere (no `battle_assets/`, `raw_assets/`, nothing inside `views/`).
- `views/` is code only.
- Enemy sprites are loaded by path (`assets/battle/...`) from `BattleModel.js` and `WorldModel.js`.
- Hero images are read from `window.IMG` (base64 in `data/assets.js`) with fallback to `assets/heroes/<id>.png`.
- Houses, trees, portal and water are still embedded as base64 in `data/*.js`, generated from `assets/` by the scripts in `tools/`. After changing those images, re-run the matching `tools/inject_*.js`.

---

## Core Game Systems

### Hero Classes (9 total, mapped to academic disciplines)
Scholar (General Studies), Engineer, Historian, Medic, Artist, Scientist, Coder, Linguist, Mathematician.

### World Regions (5 total)
Five themed regions with their own enemies; players travel through portals.

### NPC Archetypes
Teachers (hints), Challengers (start quiz battles), Advisors (tips), Deceivers (misleading info).

### Battle System
1. Player meets an enemy or challenger NPC
2. AI generates quiz questions from the uploaded study material (PDF)
3. Correct answer → player deals damage
4. Wrong answer → player takes damage
5. Battle ends when player or enemy HP reaches 0

### AI Quiz System
- Player uploads a PDF; pdf.js extracts the text
- Text is sent to the Claude API; it returns multiple-choice or open-ended questions
- **Fallback:** if the API fails, pre-defined backup questions are used

---

## API Integration
- **Endpoint:** `https://api.anthropic.com/v1/messages`
- **Model:** claude-sonnet (check current model string)
- **Auth:** `x-api-key` header AND `Authorization: Bearer` header (both required)
- **Required for browser calls:** `anthropic-dangerous-direct-browser-access: true`
- Never commit real API keys.

---

## Known Bugs (Previously Fixed — DO NOT Reintroduce)
1. **NPC Lookup Bug** — incorrect NPC ID referencing; IDs standardised across the code.
2. **Missing API Authorization Header** — quiz fell back to defaults; both auth headers now sent.
3. **Portal Teleport Loop** — player was instantly teleported back; fixed with a cooldown/debounce after portal entry.
4. **PDF Text Extraction** — pdf.js missed text in some PDFs; now iterates all pages and concatenates.

---

## Coding Conventions
- Vanilla JS only — no TypeScript, React or build tools
- Functional, modular style; avoid global pollution
- Comments in Portuguese or English
- camelCase for variables/functions, UPPER_SNAKE for constants
- No dependencies other than pdf.js (CDN) and the Claude API

---

## Current State & Priorities
- Game is functional: 5 regions, 9 classes, quiz battle system
- Focus: polish for a deployable, portfolio-ready version
- Ideas: better battle UI/UX feedback, save/load (localStorage), more question types, sound, mobile responsiveness, leaderboard/XP tracking

---

## Developer Context
- T2 is a web development student (Node.js, Express, REST APIs, Sequelize in coursework)
- Primary language: European Portuguese — reply in Portuguese (Portugal)
- Prefers hands-on solutions over long explanations
- Project is a portfolio piece showing AI integration skills

---

## Rules for Agents
1. Preserve the vanilla JS approach — no frameworks or build tools
2. Keep images in `files/assets/<type>/`; runtime-embedded images stay as base64 in `data/*.js` (regenerate with `tools/`)
3. Test API integration carefully — never remove the Authorization headers
4. Maintain the portal cooldown mechanism
5. When in doubt, ask before making architectural changes
6. Keep the pixel-art aesthetic consistent
7. UI text can be in English (the game is in English)
8. Never move/delete files with wildcards into a non-existent destination — check first (an earlier mistake overwrote images)
