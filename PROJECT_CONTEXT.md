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

Known data limits: addresses are area-level only; hours and prices are approximate ("About…"); `seed.sql` leaves `image_url` empty, and `images.sql` fills it for all 8 neighborhoods and 37 of the 40 spots. Spot-check about 10 places on Google Maps before presenting. The user originally wanted up to ~100 spots, so a **second seed round** (about 12 per neighborhood) is planned for later.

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

Plan: 11 build steps. **Steps 1–10 are done, merged into `main` and pushed** (step 10 is commit `b07a372`). **Step 11 is in progress** on the branch `feature/polish`, in four parts (A to D). **Part A (photos) is done, tested and committed** (2026-12-16) on that branch; it is not pushed or merged yet. **Part B (design) is next.** The full plan for parts B, C and D is in section 8.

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
| **11B** | **NEXT.** Design: home page carousel, banners, one consistent style, dark/light toggle, favicon | Pending |
| 11C | MCP server and Claude Code hooks (practice) | Pending |
| 11D | Finish: README, final review, full browser test, merge and push | Pending |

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
- `shibuya`, `asakusa`, `shinjuku`, `akihabara` and `ueno` also have a `-wide.jpg` version (1920px) for the home page carousel. The carousel is not built yet, and nothing uses these files yet.
- No good photo was found for Isetan Shinjuku, Hoppy Street and Gonpachi Nishi-Azabu, so they show the placeholder.
- `components/Photo.jsx` shows a photo in a fixed 3:2 box, or the placeholder when `src` is empty or fails to load.
- `images.sql` must be run after `seed.sql`. It only sets `image_url`, so it keeps users and saved spots.

Review findings deliberately skipped: (4) dev-only "cannot reach server" message when the Vite proxy returns a 5xx; (7) saved spots saved in the same second are ordered by spot id.

Step 10 review finding skipped on purpose:
- My Saved can miss a spot if it is opened while a save is still running (or still show one that is being removed). Opening the page again fixes it.

Step 8 review findings also skipped on purpose:
- A neighborhood page opened with a category that has no spots there shows "← All interests" instead of a link back to that category.
- Cached browse data stays until the browser is refreshed, so refresh open tabs after reloading `seed.sql`.

## 6. Planned extras and open items

- **Dark/light mode toggle**: part B (section 8). `client/src/index.css` keeps all colors as CSS variables in `:root`, so a dark theme only has to override those.
- Second, larger seed round (about 100 spots total).
- Photos for the 3 spots that still show the placeholder.
- Final README and a last security and bug review: part D (section 8).
- End-to-end browser test from the plan: register, pick Food & Nightlife, open a neighborhood, open a spot, Save, see it on My Saved, Remove, log out, Save sends you to login.

## 7. Environment notes (Windows)

- Server: `cd server` then `npm run dev` (port 5000). Client: `cd client` then `npm run dev` (port 5173). Use two terminals.
- If the server prints "Could not start the server on port 5000: ... EADDRINUSE", another program (often an older copy of the server) is using the port. Stop it with `Ctrl+C`, then type `rs` in the nodemon terminal. Express 5 also calls the `app.listen` callback when listening fails, so `server/index.js` must keep its `err` check; without it the server prints "Server running" and exits cleanly.
- `mysql` was added to PATH; it asks for the root password each time. **Type the password in the terminal. Never paste it into chat.**
- `server/.env` exists locally (DB password, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`). It is gitignored. Only `.env.example` is committed.
- PowerShell script policy was set with `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, so plain `npm` works. If it breaks, use `npm.cmd`.
- Claude Code runs in "Manual" mode (asks before each edit or command). Plan mode is only for planning. Do not use "allow all edits" or auto mode while learning.
- Workflow per step: one prompt, test it in the browser or with `Invoke-RestMethod`, commit, then `git push origin main`. Pushing may open a GitHub browser sign-in the first time.

## 8. Next: the plan for step 11, parts B, C and D

Start a new chat for each part. Read `CLAUDE.md` and this file, run `git log --oneline -10`, stay on the branch `feature/polish`, and build only that part. Then stop and let the user test it. Commit only after the user says so, and do not push before part D.

Before testing, start MySQL if needed, then the server and the client (two terminals). `http://localhost:5000/api/health` should report the server and database as ok. If the database was reset, run `images.sql` after `seed.sql`.

### Part B: design (next)

Make the app look like a professional, lively travel site. No server or database changes, no new packages, no CSS framework, no external fonts.

**Home page, top to bottom:**

1. **Carousel** with 5 slides: Shibuya, Asakusa, Shinjuku, Akihabara, Ueno, using the `-wide.jpg` photos in `client/public/images`.
   - Each slide has the name, one short line and an "Explore <name>" button to its neighborhood page.
   - Changes every 6 seconds. Pauses on hover, on keyboard focus and when the tab is hidden.
   - Arrows, dots, a pause/play button, and swipe on phones.
   - No automatic movement with reduced motion.
   - Text is readable on every photo.
   - Load only the first photo right away.
   - Still works if the categories fail to load.
2. **"How it works"** guide in 3 steps: pick an interest, choose a neighborhood, save your favorites.
3. **The 6 category tiles**, with photos we already have in `client/public/images`. Match them by category slug in the client, with no database change. If a category has no photo, show the normal placeholder.

   | Category | Slug | Photo |
   |---|---|---|
   | Luxury | `luxury` | `ginza-six.jpg` |
   | Shopping | `shopping` | `takeshita-street.jpg` |
   | Anime & Gaming | `anime-gaming` | `super-potato.jpg` |
   | Traditional Culture | `traditional-culture` | `senso-ji.jpg` |
   | Food & Nightlife | `food-nightlife` | `omoide-yokocho.jpg` |
   | Nature & Parks | `nature-parks` | `shinjuku-gyoen.jpg` |

**Other pages:**

- Neighborhood page: a wide photo banner.
- Spot page: a large photo, simple icons and a visible Save button.
- My Saved (with a friendly empty message), Login and Register: the same style.

**Whole app:**

- One consistent style for colors, spacing, buttons and cards.
- Small hover and fade-in effects, off with reduced motion.
- Dark/light toggle in the Navbar: starts with the system setting, remembers the choice, no flash of the wrong theme, no crash if storage is blocked.
- Favicon (it is missing now, which causes a harmless 404 in the browser console).
- "Could not check your login" as visible text, also on phones (now it is only hover text).
- Check 320, 375, 768 and 1280px in both themes: no sideways scrolling, readable contrast, visible keyboard focus.
- All existing features keep working.

### Part C: MCP and hooks

To practise what the user studied. No changes to `client/` or `server/`. Check the official docs first.

- **`mcp-server/`** with its own `package.json`: plain JavaScript, stdio, the official MCP SDK.
  - Read-only tools `list_categories`, `find_spots` and `get_spot`.
  - They use the public API at `localhost:5000`, never MySQL or `.env`.
  - Clear message if the API is not running.
  - Logs go to stderr only.
  - Registered in `.mcp.json`.
- **`.claude/settings.json`** with two hooks that work on Windows:
  - `PreToolUse` blocks reading or changing `server/.env`, but allows `.env.example`.
  - `PostToolUse` runs the client build after edits in `client/src` and shows Claude any error.
- Finish with a short demo script and a simple explanation.

### Part D: finish

- README with setup, features, schema, screenshots, MCP and hooks.
- Final code and security review.
- Full browser test (the end-to-end test in section 6).
- Merge into `main` and push.
