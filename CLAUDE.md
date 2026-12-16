# Tokyo Travel Guide
> **Current Progress & Active Tasks:** Read `@PROJECT_CONTEXT.md` before starting any work.

A web app for exploring Tokyo: pick an interest category → see matching neighborhoods → open a neighborhood's spot cards → open a spot's detail page. Logged-in users can save spots.

- `client/`: React + Vite (plain JavaScript)
- `server/`: Node.js + Express, MySQL (`mysql2`), JWT auth with bcrypt

## Rules

- **Keep it simple.** No TypeScript, no ORM, no state library (React state plus one `AuthContext`), and no CSS framework unless asked.
- **Plain JavaScript** (ES modules) in both client and server.
- **Parameterized SQL queries only.** Use `?` placeholders with `mysql2`, e.g. `pool.query('SELECT * FROM spots WHERE id = ?', [id])`. Never build SQL by joining strings or template literals with user input.
- **Secrets live in `server/.env` and are never committed.** `.env` is in `.gitignore`. `server/.env.example` is committed with placeholder values only. When a new setting is added, add it to `.env.example` too.
- Passwords are hashed with **bcrypt**. JWTs are sent as `Authorization: Bearer <token>`.
- Browsing is public. Only the saved-spots endpoints need a login.
- Errors from the API return JSON `{ "error": "message" }` with a suitable status code.

## How to run (Windows PowerShell, from the repo root)

PowerShell 5.1 has no `<` redirection and no `&&`, so run each command on its own line.

1. **Create and fill the database** (asks for the MySQL password each time):
   ```powershell
   mysql -u root -p -e "source server/db/schema.sql"
   mysql -u root -p -e "source server/db/seed.sql"
   ```
2. **Start the server** at http://localhost:5000:
   ```powershell
   cd server
   npm install
   Copy-Item .env.example .env   # first time only; then open .env and fill in DB_PASSWORD and JWT_SECRET
   npm run dev
   ```
3. **Start the client** in a second PowerShell window, at http://localhost:5173 (Vite proxies `/api` to port 5000):
   ```powershell
   cd client
   npm install
   npm run dev
   ```
4. **Reset the data** after changing `seed.sql`: run both `mysql` lines from step 1 again. `schema.sql` drops and recreates the `tokyo_guide` database, which also deletes all users and saved spots.

## Project layout

```
server/
  index.js              Express app, routes, error handler
  db.js                 mysql2/promise pool, configured from .env
  middleware/auth.js    requireAuth: verifies the JWT and sets req.user
  routes/               auth, categories, neighborhoods, spots, saved
  db/schema.sql         tables
  db/seed.sql           categories, neighborhoods, spots
client/src/
  App.jsx               routes
  api.js                fetch wrapper that adds the Bearer token
  AuthContext.jsx       user + token (localStorage), login/logout
  components/           Navbar, SpotCard, NeighborhoodCard, SaveButton, ProtectedRoute
  pages/                Home, Login, Register, Category, Neighborhood, SpotDetail, Saved
```

## Seed data

Seed SQL refers to rows by `slug` (e.g. `(SELECT id FROM neighborhoods WHERE slug = 'asakusa')`), not hard-coded ids, so new neighborhoods and spots can be appended to the end of `seed.sql`.
