# Tokyo Travel Guide

![Home page with a photo slideshow of Tokyo neighborhoods](docs/screenshots/home.png)

A web app for exploring Tokyo. Pick an interest, see which neighborhoods match it, and open a spot to read the details. Anyone can browse, and logged-in users can save their favorite spots.

## Features

- **Browse by interest:** 6 categories, 8 neighborhoods and 40 spots.
- **Matching spots first:** a neighborhood page shows the spots for your interest first, then the other spots there.
- **Spot details:** address, nearest station, opening hours, best time to visit and budget.
- **Accounts:** register, log in and log out.
- **My Saved:** save spots, see them on one page and remove them.
- **Home page slideshow** with a pause button. It does not move by itself if your system is set to reduce motion.
- **Light and dark mode:** follows your system until you choose one.

## Screenshots

**Category:** neighborhoods that have spots for the chosen interest

![Category page for Food & Nightlife](docs/screenshots/category.png)

**Neighborhood:** spots for the chosen interest come first

![Neighborhood page for Shinjuku](docs/screenshots/neighborhood.png)

**Spot:** details, with a button to save or remove it

![Spot page for Omoide Yokocho](docs/screenshots/spot.png)

**My Saved:** the spots you saved (login needed)

![My Saved page with one saved spot](docs/screenshots/saved.png)

**Dark mode:** the home page in the dark theme

![Home page in dark mode](docs/screenshots/home-dark.png)

## Tech used

| Part | Tech |
|---|---|
| Client | React, Vite, React Router, plain JavaScript and CSS |
| Server | Node.js, Express |
| Database | MySQL (`mysql2`) |
| Login | JSON Web Tokens (JWT), bcrypt |
| Claude Code extras | MCP server, hooks |

## Setup (Windows PowerShell)

PowerShell 5.1 does not support `&&` or `<`, so run the commands one line at a time.

### 1. Requirements

- Git
- Node.js 22.22 or newer
- MySQL Server, running, with the `mysql` command in your PATH

### 2. Clone the project

```powershell
git clone https://github.com/Tecnos-AI-Learning/WebApp_MeghanaJammu.git
cd WebApp_MeghanaJammu
```

### 3. Create the database

> **Warning:** `schema.sql` deletes the whole `tokyo_guide` database and creates it again. **All users and saved spots are deleted.**

Run these in the project folder, in this order. Each one asks for your MySQL password.

```powershell
mysql -u root -p -e "source server/db/schema.sql"
mysql -u root -p -e "source server/db/seed.sql"
mysql -u root -p -e "source server/db/images.sql"
```

### 4. Server settings

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Create a random secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Open `server/.env` in an editor and set:

- `DB_PASSWORD`: your MySQL password
- `JWT_SECRET`: the random text from the command above. The server does not start with the example value.

Never commit this file. Git already ignores it.

### 5. Start the server

Still in the `server` folder:

```powershell
npm run dev
```

Open http://localhost:5000/api/health to check it. You should see `{"status":"ok","db":"ok"}`.

### 6. Start the client

Open a second PowerShell window in the project folder:

```powershell
cd client
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Database

| Table | What it holds |
|---|---|
| `users` | Name, email and password hash |
| `categories` | The 6 interests |
| `neighborhoods` | The 8 areas |
| `spots` | Places to visit. Each has one neighborhood and one category. |
| `saved_spots` | Which user saved which spot, and when |

```mermaid
erDiagram
    neighborhoods ||--o{ spots : "has"
    categories ||--o{ spots : "groups"
    users ||--o{ saved_spots : "saves"
    spots ||--o{ saved_spots : "is saved in"
```

A neighborhood matches a category when it has at least one spot in it. A user cannot save the same spot twice.

## API

All paths start with `/api`. Routes that need a login expect the header `Authorization: Bearer <token>`. Errors look like `{ "error": "message" }`.

| Method | Path | Login | What it does |
|---|---|---|---|
| GET | `/health` | No | Checks the server and database |
| POST | `/auth/register` | No | Creates an account and returns a token |
| POST | `/auth/login` | No | Logs in and returns a token |
| GET | `/auth/me` | Yes | Returns the logged-in user |
| GET | `/categories` | No | Lists all categories |
| GET | `/categories/:slug/neighborhoods` | No | Lists neighborhoods with spots in this category |
| GET | `/neighborhoods/:slug` | No | Returns a neighborhood and its spots. Add `?category=slug` to list that category first. |
| GET | `/spots/:id` | No | Returns all details of one spot |
| GET | `/saved` | Yes | Lists your saved spots, newest first |
| POST | `/saved/:spotId` | Yes | Saves a spot |
| DELETE | `/saved/:spotId` | Yes | Removes a saved spot |

## Security

- Passwords are stored only as bcrypt hashes.
- SQL queries use `?` placeholders, which protects against SQL injection.
- Login tokens expire after 7 days by default, and the server checks that the account still exists.
- After 10 failed login or register tries in 15 minutes, more tries are blocked until the 15 minutes are over.
- A failed login does not show whether the email is registered.
- The server only accepts connections from the same computer.
- Secrets are kept in `server/.env`, which is not in Git.

## MCP server and hooks

These are extras for [Claude Code](https://claude.com/claude-code). The web app works without them.

**What they do**

- The **MCP server** (`mcp-server/`) gives Claude three read-only tools for this app's data: `list_categories`, `find_spots` and `get_spot`. It uses the public API.
- The **blocking hook** stops Claude from opening `.env` files. `.env.example` is allowed.
- The **build hook** builds the client after Claude edits a file in `client/src`, and shows Claude any build error.

**How to try them**

1. Install the MCP server once, from the project folder:
   ```powershell
   cd mcp-server
   npm install
   cd ..
   ```
2. Start the API server (setup step 5).
3. Open Claude Code in the project folder and allow the `tokyo-guide` MCP server if it asks.
4. Ask: "Which anime spots are in Akihabara?" Claude should find Akihabara Radio Kaikan and Super Potato.
5. Ask Claude to run `ls server/.env`. The hook should block it.

You can also test the blocking hook without Claude:

```powershell
node .claude/hooks/test-block-env.mjs
```

**Limits:** The hooks help prevent accidents, but they are not full security: some commands can still read `.env` without naming it. The build hook finds build errors only, not wrong behavior in the browser. The MCP server always uses port 5000.

## Known limits

- The app is made to run on your own computer. It is not set up for public hosting.
- Addresses show only the area. Opening hours and prices are approximate, so check the official site before you visit.
- Three spots have no photo and show a placeholder: Isetan Shinjuku, Hoppy Street and Gonpachi Nishi-Azabu.
- There is no search and no admin page. Spots are added in `server/db/seed.sql`.
- If you save a spot in one browser tab, other open tabs show it only after a refresh.

## Photo credits

All photos are from Wikimedia Commons, under CC0, CC BY or CC BY-SA licenses. The author and license of each photo are on the app's `/credits` page and in [client/src/photoCredits.js](client/src/photoCredits.js).
