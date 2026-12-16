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

Known data limits: addresses are area-level only; hours and prices are approximate ("About…"); `image_url` is empty for every row. Spot-check about 10 places on Google Maps before presenting. The user originally wanted up to ~100 spots, so a **second seed round** (about 12 per neighborhood) is planned for later.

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

Plan: 11 build steps. **Steps 1–9 are done, merged into `main` and pushed** (step 9 is commit `8dc38fa`). **Step 10 is done, tested and committed** (2026-12-16) on the local branch `feature/saved-spots`; it is not pushed or merged into `main` yet. **Step 11 is next.**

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
| **11** | **NEXT.** Polish: loading and error states, CSS, dark/light toggle, favicon (missing, causes a harmless 404 in the browser console), show "Could not check your login" as visible text in the Navbar (now only hover text, which phone users cannot see), README | Pending |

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

Review findings deliberately skipped: (4) dev-only "cannot reach server" message when the Vite proxy returns a 5xx; (7) saved spots saved in the same second are ordered by spot id.

Step 10 review finding skipped on purpose:
- My Saved can miss a spot if it is opened while a save is still running (or still show one that is being removed). Opening the page again fixes it.

Step 8 review findings also skipped on purpose:
- A neighborhood page opened with a category that has no spots there shows "← All interests" instead of a link back to that category.
- Cached browse data stays until the browser is refreshed, so refresh open tabs after reloading `seed.sql`.

## 6. Planned extras and open items

- **Dark/light mode toggle** in the Navbar (user asked for it). Use CSS variables for colors, remember the choice in `localStorage`, default to the system preference. Not built yet, but `client/src/index.css` now keeps all colors as CSS variables in `:root`, so a dark theme only has to override those.
- Second, larger seed round (about 100 spots total).
- Real images or placeholders for `image_url`.
- Final README (setup steps, schema, screenshots) and a last security and bug review.
- End-to-end browser test from the plan: register, pick Food & Nightlife, open a neighborhood, open a spot, Save, see it on My Saved, Remove, log out, Save sends you to login.

## 7. Environment notes (Windows)

- Server: `cd server` then `npm run dev` (port 5000). Client: `cd client` then `npm run dev` (port 5173). Use two terminals.
- If the server prints "Could not start the server on port 5000: ... EADDRINUSE", another program (often an older copy of the server) is using the port. Stop it with `Ctrl+C`, then type `rs` in the nodemon terminal. Express 5 also calls the `app.listen` callback when listening fails, so `server/index.js` must keep its `err` check; without it the server prints "Server running" and exits cleanly.
- `mysql` was added to PATH; it asks for the root password each time. **Type the password in the terminal. Never paste it into chat.**
- `server/.env` exists locally (DB password, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`). It is gitignored. Only `.env.example` is committed.
- PowerShell script policy was set with `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, so plain `npm` works. If it breaks, use `npm.cmd`.
- Claude Code runs in "Manual" mode (asks before each edit or command). Plan mode is only for planning. Do not use "allow all edits" or auto mode while learning.
- Workflow per step: one prompt, test it in the browser or with `Invoke-RestMethod`, commit, then `git push origin main`. Pushing may open a GitHub browser sign-in the first time.

## 8. Exact next steps

1. Start MySQL if needed, then run the server and the client (two terminals). Confirm `http://localhost:5000/api/health` reports the server and database as ok.
2. Step 10 is already tested. To recheck it at `http://localhost:5173`:
   - Logged out, open a spot and click Save: you go to Login. After login you return to that spot, and it is not saved yet.
   - Click Save: "✓ Saved" and a Remove button appear. Refresh: it is still saved.
   - Click My Saved in the Navbar: the spot is listed. Click Remove: the empty message and the link to Explore appear.
   - Click Logout on My Saved: you go to Home. Then open `/saved`: you go to Login, and return to `/saved` after login.
   - Stop the server and click Save on a spot: an error message appears. Refresh `/saved`: "Could not check your login." with "Try again", not the Login page.
   - Open `/saved` in two tabs, log out in one and log in as another user: the other tab shows only the new user's spots.
3. When ready, push `feature/saved-spots` and merge it into `main`.
4. Start step 11 (polish) in a new chat: read `CLAUDE.md` and this file, run `git log --oneline -10`, create a branch from `main`, and build step 11 only.
