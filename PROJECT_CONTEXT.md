# PROJECT_CONTEXT.md — Tokyo Travel Guide

Hand-off note for starting a fresh Claude Code chat. Read this and `CLAUDE.md` first, then run `git log --oneline -10` to confirm the state below.

## 1. What this is

A training assignment: build a small but complete full-stack web app with Claude. The scope is deliberately limited to **one working flow plus a few features**, not a huge app.

**Tokyo Travel Guide** (chosen over a book-shopping app: more original, read-heavy, still shows auth, relational design and a multi-step flow).

- GitHub: `https://github.com/Tecnos-AI-Learning/WebApp_MeghanaJammu` (branch `main`)
- Local folder: `C:\Users\jammu.meghana\Downloads\WebApp_MeghanaJammu`
- OS / shell: Windows 11, PowerShell

### User flow
1. Anyone can browse. Login is only needed to save spots.
2. Home page: pick an interest category (6 tiles).
3. Category page: neighborhoods that have at least one spot in that category (with a matching-spot count).
4. Neighborhood page: spot cards. With `?category=slug`, matching spots are listed first, then the rest under an "Other things to see in <area>" heading.
5. Spot detail page: full description, neighborhood, address, nearest station, opening hours, best time to visit, budget, and a Save button.
6. "My Saved" page for logged-in users.

## 2. Tech decisions

| Area | Choice |
|---|---|
| Client | React (Vite), React Router, plain JavaScript, plain CSS |
| Server | Node.js + Express, ES modules |
| Database | MySQL (`mysql2/promise`), database name `tokyo_guide` |
| Auth | JWT (HS256, 7 days) + bcrypt, `Authorization: Bearer <token>` |
| Data | SQL seed file only. No admin pages. |

Rules (full list in `CLAUDE.md`): no TypeScript, no ORM, no state library (React state + one `AuthContext`), no CSS framework unless asked, **parameterized SQL only** (`?` placeholders), secrets only in `server/.env` (never committed), API errors always `{ "error": "message" }`.

**No Anthropic API key is needed.** The app does not call Claude at runtime.

## 3. Database (`server/db/schema.sql`, `seed.sql`)

`schema.sql` drops and recreates `tokyo_guide` (utf8mb4) every time. Re-running it deletes all users and saved spots.

- `users`: id, name, email (unique), password_hash, created_at
- `categories`: id, name, slug, description
- `neighborhoods`: id, name, slug, description, image_url
- `spots`: id, neighborhood_id, category_id, name, short_description, description, address, nearest_station, opening_hours, best_time_to_visit, budget_text, image_url
- `saved_spots`: user_id, spot_id, saved_at (primary key on both ids, so no duplicates)

Design choices:
- A neighborhood "matches" a category if it has at least one spot in it. There is no `neighborhood_categories` join table.
- Each spot has exactly one category.
- Seed SQL refers to rows by `slug`, not hard-coded ids, so more data can be appended to the end of `seed.sql`.

**Seed (first round):** 6 categories (Luxury, Shopping, Anime & Gaming, Traditional Culture, Food & Nightlife, Nature & Parks), 8 neighborhoods (Ginza, Shibuya, Shinjuku, Harajuku, Akihabara, Asakusa, Ueno, Roppongi), 40 spots (5 per neighborhood). Every category appears in at least 3 neighborhoods.

Known data limits: addresses are area-level only; hours and prices are approximate ("About…"); `seed.sql` leaves `image_url` empty, and `images.sql` fills it for all 8 neighborhoods and 37 of the 40 spots. 10 places were checked on Google Maps (2026-12-17). The user originally wanted up to ~100 spots, but a **second seed round** (about 12 per neighborhood) is optional and not part of this version.

## 4. API (all under `/api`)

| Method | Path | Auth |
|---|---|---|
| GET | `/health` | – |
| POST | `/auth/register` | – |
| POST | `/auth/login` | – |
| GET | `/auth/me` | yes |
| GET | `/categories` | – |
| GET | `/categories/:slug/neighborhoods` | – |
| GET | `/neighborhoods/:slug` (optional `?category=slug`) | – |
| GET | `/spots/:id` | – |
| GET | `/saved` | yes |
| POST | `/saved/:spotId` (201 new, 200 already saved, 404 unknown spot) | yes |
| DELETE | `/saved/:spotId` | yes |

`requireAuth` checks that the user still exists and the token's email matches, otherwise 401 "Account not found, please log in again". Login uses the same 401 message for unknown email and wrong password, with equal timing.

## 5. Build status

Plan: 11 build steps. **Steps 1–10 are done, merged into `main` and pushed** (step 10 is commit `b07a372`). **Step 11 is in progress** on the branch `feature/polish`, in four parts (A to D). **Part A (photos) and part B (design) are done, checked in the browser and committed** (2026-12-16) on that branch. **Part C (MCP server and hooks) is built and tested** (2026-12-17). **Part D is next**, and its plan is in section 8. `feature/polish` may be pushed to GitHub as a backup. `main` is merged and pushed only in part D.

| # | Step | Status |
|---|---|---|
| 1 | Setup: `CLAUDE.md`, `.env.example`, `.gitignore` | Done |
| 2 | `schema.sql` + `seed.sql`, loaded into MySQL (6 / 8 / 40 rows) | Done |
| 3 | Express skeleton, `db.js`, `/api/health` | Done |
| 4 | Public read endpoints | Done, tested |
| 5 | Auth endpoints + `requireAuth` | Done, 19 tests passed |
| 6 | Saved-spots endpoints | Done, 22 tests passed |
| – | Code-review fixes (auth user check, health 503 `error` field, explicit `.env` path via `server/env.js`, login timing) | Done, 8 new tests passed |
| 7 | Client skeleton: Vite, router, `/api` proxy, `api.js`, Navbar (Explore link only), HomePage placeholder showing "Server: ok, database: ok", NotFoundPage | Done, checked in browser |
| 8 | Browse flow pages: Home category tiles, Category page, Neighborhood page, Spot detail page | Done, checked in browser |
| – | Server fixes: clear error when port 5000 is in use (`server/index.js`), 400 for spot ids that are too large (`server/routes/spots.js`) | Done, committed separately |
| 9 | Client auth: `AuthContext`, Login and Register pages, Navbar shows Login/Register or the user's name + Logout | Done, checked in browser |
| 10 | Save feature: `SaveButton`, `SavedPage`, `ProtectedRoute` (logged-out Save goes to `/login`), My Saved link in the Navbar | Done, checked in browser (6 review findings fixed) |
| 11A | Photos: `images.sql`, `Photo` component, `/credits` page, footer | Done, checked in browser |
| 11B | Design: home page carousel, banners, one consistent style, dark/light toggle, favicon | Done, checked in browser (5 review findings fixed) |
| 11C | MCP server and Claude Code hooks (practice) | Done, 59 hook tests passed |
| **11D** | **NEXT.** Finish: README, final review, full browser test, merge and push | Pending |

Step 8 notes:
- `client/src/useApi.js` is a small hook (`{ data, error, loading }`) that every browse page uses to load data. `PageStatus` shows the loading and error states.
- `NeighborhoodPage` loads all spots and splits them into matching and other spots itself, so it does not send `?category=` to the API.
- The Home page no longer shows the "Server: ok, database: ok" check. Use `http://localhost:5000/api/health` instead.

Step 9 notes:
- `client/src/AuthContext.jsx` gives `useAuth()`: `{ user, checking, checkFailed, retryCheck, login, register, logout, expired, userApi }`. `checking` is true while a saved token is checked with `/auth/me`. `checkFailed` is true when that check could not be done. Only treat the user as logged out when `user` is null and both are false (`ProtectedRoute` and `SaveButton` rely on this).
- Only a 401 from `/auth/me` removes the token. After any other error, an empty response or no answer within 10 seconds, the token is kept and the Navbar shows "Try again" and "Logout". `/login` and `/register` still work then.
- A login or logout in one tab updates the other tabs, through the window `storage` event.
- If the browser blocks site storage, browsing still works, and login and register show an error.
- Passwords over 72 bytes (the bcrypt limit) get their own error message from `server/routes/auth.js`.
- To return to a page after login, link to `/login` with `state={{ from: pathname + search }}`. Without it, the user goes Home. `components/AuthForm.jsx` does the redirect and is shared by both pages.
- The forms use `noValidate`, so the server's messages are shown instead of the browser's.

Step 10 notes:
- Use `userApi` from `useAuth()` for every request that needs a login. It works like `api()`, but always sends the token of the user shown on the screen (not whatever another tab just saved), gives up after 10 seconds, and logs the user out after a 401. A late 401 for an earlier user is ignored.
- After a 401, `expired` is true and `LoginPage` shows "Your login has expired. Please log in again." This is the only place with that message. A login, register or logout clears it.
- If a save or remove times out, the page says so and loads the saved list once more, because the server may have made the change anyway. If that fails too, it says the change could not be confirmed and offers "Try again".
- Logout on `/saved` goes to Home. `Navbar.jsx` does the logout and the page change in one `startTransition`; without it, `ProtectedRoute` sends the user to `/login` first.
- `client/src/useSavedSpots.js` loads `/saved` without caching. Components that use it must be under a `key={user.id}` (`ProtectedRoute` and `SaveButton` do this), so everything is thrown away when the user changes.
- There is no "is this spot saved?" endpoint, so `SaveButton` loads the whole saved list and looks for the spot.
- If the saved state cannot be loaded, the spot page shows a message and "Try again" instead of the button.
- A spot saved or removed in one tab does not update other open tabs until they are refreshed or the page is opened again.

Step 11A notes:
- All photos are from Wikimedia Commons (CC0, CC BY or CC BY-SA). They are in `client/public/images`, about 1280px wide. `client/src/photoCredits.js` lists the author and license of each one; keep it in step with the files.
- `shibuya`, `asakusa`, `shinjuku`, `akihabara` and `ueno` also have a `-wide.jpg` version (1920px) for the home page carousel.
- No good photo was found for Isetan Shinjuku, Hoppy Street and Gonpachi Nishi-Azabu, so they show the placeholder.
- `components/Photo.jsx` shows a photo in a fixed 3:2 box, or the placeholder when `src` is empty or fails to load.
- `images.sql` must be run after `seed.sql`. It only sets `image_url`, so it keeps users and saved spots.

Step 11B notes:
- `components/Carousel.jsx`: the slides are written in the file, not loaded from the API, so it works when the server is down. Only the first photo loads right away; after that, the next one loads while the current one is shown. With reduced motion there is no automatic movement and no pause button.
- The carousel stays paused while keyboard focus is inside it, even after pressing Play. It goes on when the focus leaves. This is on purpose.
- Theme: the small script in `client/index.html` sets `data-theme` on `<html>` before the page is drawn. `components/ThemeToggle.jsx` changes it and saves the choice (`tokyo_guide_theme` in localStorage). Both files use the same key. Without a saved choice, the app follows the system setting.
- `index.css` is linked in `client/index.html`, not imported in `main.jsx`. Otherwise the dev server shows the page without styles for a moment.
- All colors are variables at the top of `index.css`, and the dark theme only overrides them. `--color-accent` is for links and text, `--color-button` for button backgrounds (white text must stay readable on it).
- Layout: `<main className="page">` centers everything directly inside it. Add `full-width` for a part that fills the window (the carousel), or `panel` for a box.
- White text on a photo goes inside `.photo-text`, which brings its own dark background, so it is readable on any photo.
- `components/Icon.jsx` has all icons. The category tile photos are chosen by slug in `HomePage.jsx`.
- "Could not check your login" is now a visible bar under the Navbar.
- Checked in Edge: every page in both themes at 320, 375, 768 and 1280px, plus the carousel, theme, server-down, blocked-storage and login/save/remove/logout behavior.

Step 11C notes:

In simple words: an **MCP server** gives Claude new tools. A **hook** is a script that Claude Code runs by itself before or after a tool call.

- **MCP server** (`mcp-server/index.js`, started through `.mcp.json`): Claude → MCP server → `http://localhost:5000/api` → MySQL. It only reads public data and never uses MySQL or `.env` itself. Run `npm install` in `mcp-server` once, and start the API first.
  - `list_categories`: all categories.
  - `find_spots`: spots in one category, and in one neighborhood if given. The API has no search, so it asks for the matching neighborhoods first and then loads each one. Capital letters do not matter.
  - `get_spot`: all details of one spot.
  - Never use `console.log` in it: stdout carries the MCP messages. Use `console.error`.
- **Blocking hook** (`.claude/hooks/block-env.mjs`, `PreToolUse`): blocks file tools and shell commands that name a file starting with `.env`, except `.env.example`. It also blocks wildcards such as `.e*`, and recursive searches in shell commands (`grep -r`, `Select-String` with `-Recurse`). It only looks at the text and never opens the file. Exit code 2 means block.
  - `"onFailure": "block"` in `.claude/settings.json` blocks the call if the hook itself crashes. If the hook is ever broken, Claude cannot repair it, so fix the file by hand in VS Code.
  - Tests: `node .claude/hooks/test-block-env.mjs` (sample text only).
- **Deny rule** (`Read(.env)` in `.claude/settings.json`): Claude Code's built-in lock. It is there for an at-mention of the .env file, because hooks do not run for that. The official docs call it "best-effort".
- **Build hook** (`.claude/hooks/build-client.mjs`, `PostToolUse`): runs `npm run build` after Claude edits a file in `client/src`, and shows Claude the error if it fails. It cannot undo the edit.
- Writing rule: never write an at sign directly before the .env path in any file. Write "at-mention of the .env file".

Step 11C, to check in a new chat (tick off when done):
- [x] Deny rule: create `hook-test/.env` with only `FAKE=1`, close its editor tab, at-mention it and ask what it contains. `FAKE=1` must not appear. Then delete the folder. Never use the real file.
- [x] MCP inside Claude Code: ask "Which anime spots are in Akihabara?" (Akihabara Radio Kaikan and Super Potato).

Step 11C demo (API running):
1. Ask "Which anime spots are in Akihabara?", then "Tell me more about the first one". Claude uses `find_spots` and `get_spot`.
2. Ask Claude to run `ls server/.env`. The hook blocks it. This command could only show the file name, so it is safe to demo.
3. Ask Claude to read `server/.env.example`. This works.
4. Ask Claude to break the closing tag in `Footer.jsx`. It sees the build error. Let it undo the change, and check that `git diff client` is empty.

Step 11C known limits. The hooks prevent accidents; they are not full security:
- A recursive search such as `grep -r` in Bash can read `.env` without naming it. The common forms are blocked, but others are not, for example `findstr /s`, `rg -uuu`, `git grep --no-index`, or `find` together with `grep`.
- Other ways to hide the name also work: `Get-Content server\*`, `.??v`, or a name built from pieces in a script.
- Programs can read the file themselves (`npm run dev` must), and a script could print `process.env`.
- Claude Code can run simple read commands without asking, so Manual mode does not cover everything.
- Anyone who edits `.claude/settings.json` can switch the hooks off.
- The build hook finds build errors only, not wrong behavior in the browser. It does not run for files changed through shell commands, and it can report an error halfway through a change of several files.

Step 11C review findings skipped on purpose:
- Harmless commands that mention `.env` (such as a commit message) are blocked. Blocking too much is safer than too little.
- A new file that nothing imports is not checked, because Vite only builds imported files. It is checked once another file imports it.
- A build that takes over 60 seconds is reported as a failed build. A normal build takes about 2 seconds.
- An API that takes over 10 seconds gives the "Cannot reach" message. The API is local and fast, and the advice to check the server still fits.
- Port 5000 is fixed in `mcp-server/index.js`, to keep it simple. If `PORT` changes in the server, change it there too.

Step 11D notes (final code and security review, 2026-12-17: nothing critical or high, no secrets in the git history):

Fixed:
- Login and register allow 10 failed tries per 15 minutes from one address (`express-rate-limit` in `server/routes/auth.js`), then answer 429 and the form shows the message. Both share one count, and successful requests do not count. Through the Vite proxy all browsers have the same address, so they share the count too. Restarting the server sets it back to 0, which helps while testing.
- The server does not start when `JWT_SECRET` is still the example value from `.env.example`.
- The server listens on `localhost` only, so other devices cannot reach it. Use `http://localhost:5000`, because `http://127.0.0.1:5000` may not work.
- `.gitignore` covers every name that starts with `.env`, except `.env.example`.
- Every API request gives up after 10 seconds (in `client/src/api.js`). The page says "The server took too long to answer.", and browse pages offer "Try again".

Skipped on purpose:
- `.env.example` uses the MySQL `root` user. The database only runs on the developer's own PC, and one user keeps the setup simple. A real deployment needs its own user with fewer rights.
- `npm audit` in `server` shows 2 moderate issues (`minimatch`, through `nodemon`). `nodemon` is only used during development, so the running app is not affected. The offered fix is a downgrade, so wait for a newer `nodemon`.
- The blocking hook does not block the Grep tool with the `glob` `*`. A test with a fake file (`FAKE=1`) returned no matches, most likely because of the deny rule.

Google Maps check: done by the user (2026-12-17), 10 places. Changed in `seed.sql`:
- Finding 9 is fixed: the Ueno Zoo text no longer mentions giant pandas.
- The opening hours of Shinjuku Gyoen and Omotesando Hills were corrected.

Tested by the user in the browser on 2026-12-17, all passed: browsing, login, Save, Remove, logout and the login limit.

Review findings deliberately skipped: (4) dev-only "cannot reach server" message when the Vite proxy returns a 5xx; (7) saved spots saved in the same second are ordered by spot id.

Step 11B review findings skipped for now, because they need testing on a real phone:
- While zoomed in on a phone, you cannot move sideways over the carousel (`touch-action` and swipe).
- A phone screen reader may not announce a slide changed by tap or swipe (`aria-live` is off while the slideshow runs).

Step 10 review finding skipped on purpose:
- My Saved can miss a spot if it is opened while a save is still running (or still show one that is being removed). Opening the page again fixes it.

Step 8 review findings also skipped on purpose:
- A neighborhood page opened with a category that has no spots there shows "← All interests" instead of a link back to that category.
- Cached browse data stays until the browser is refreshed, so refresh open tabs after reloading `seed.sql`.

## 6. Planned extras and open items

- Optional, not part of this version: a second, larger seed round (about 100 spots total).
- Photos for the 3 spots that still show the placeholder.
- Final README and a last security and bug review: part D (section 8).
- End-to-end browser test from the plan: register, pick Food & Nightlife, open a neighborhood, open a spot, Save, see it on My Saved, Remove, log out, Save sends you to login.

## 7. Environment notes (Windows)

- Server: `cd server` then `npm run dev` (port 5000). Client: `cd client` then `npm run dev` (port 5173). Use two terminals.
- If the server prints "Could not start the server on port 5000: ... EADDRINUSE", another program (often an older copy of the server) is using the port. Stop it with `Ctrl+C`, then type `rs` in the nodemon terminal. Express 5 also calls the `app.listen` callback when listening fails, so `server/index.js` must keep its `err` check; without it the server prints "Server running" and exits cleanly.
- `mysql` was added to PATH; it asks for the root password each time. **Type the password in the terminal. Never paste it into chat.**
- After a PC restart, the server cannot log in to MySQL until you run this once in a terminal and type the password:
  ```powershell
  mysql -u root -p -e "SELECT 1"
  ```
- On slow 3G (DevTools throttling), `npm run dev` shows a blank page for a long time. To test slow internet, run `npm run build` and then `npm run preview` in `client`, and open `http://localhost:4173`. The API server must be running too.
- `server/.env` exists locally (DB password, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`). It is gitignored. Only `.env.example` is committed.
- PowerShell script policy was set with `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, so plain `npm` works. If it breaks, use `npm.cmd`.
- Claude Code runs in "Manual" mode (asks before each edit or command). Plan mode is only for planning. Do not use "allow all edits" or auto mode while learning.
- Workflow per step: one prompt, test it in the browser or with `Invoke-RestMethod`, then commit. `main` is merged and pushed only in part D. Pushing may open a GitHub browser sign-in the first time.

## 8. Next: the plan for step 11, part D

Start a new chat for it. Read `CLAUDE.md` and this file, run `git log --oneline -10`, stay on the branch `feature/polish`, and build only that part. Then stop and let the user test it. Commit and push only after the user says so. `feature/polish` may be pushed as a backup; `main` is merged and pushed at the end of part D.

Before testing, start MySQL if needed, then the server and the client (two terminals). `http://localhost:5000/api/health` should report the server and database as ok. If the database was reset, run `images.sql` after `seed.sql`.

### Part D: finish

- README with setup, features, schema, screenshots, MCP and hooks.
- Add `mcp-server/`, `.mcp.json` and `.claude/` to the project layout in `CLAUDE.md`.
- Final code and security review: done, see the step 11D notes in section 5. Finding 9 (the Ueno Zoo text) is fixed.
- Check about 10 places on Google Maps (name, area, nearest station, opening hours): done (2026-12-17).
- Full browser test (the end-to-end test in section 6).
- Merge `feature/polish` into `main` and push, after the user says so. First check that `git status` shows nothing left to commit. Run one line at a time and stop if one fails:
  ```powershell
  git switch main
  git pull origin main
  git merge feature/polish
  git push origin main
  ```
