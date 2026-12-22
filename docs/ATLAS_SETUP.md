# MongoDB Atlas Setup & Testing Phase 3 Locally

## Why this step is on you, not me

This project's cloud development session runs in a sandboxed container whose
outbound network is restricted to a specific allowlist of hosts (package
registries, GitHub, a few others) — `*.mongodb.net` is not on it, and MongoDB's
connection protocol doesn't go over plain HTTPS anyway. So **this session
cannot connect to your MongoDB Atlas cluster**, even once you have one. That's
fine — the actual register/login flow is the kind of thing you should run and
watch work on your own machine regardless, as part of learning it.

What *was* verified in the cloud session: all the pure logic that doesn't need
a live database — password hashing/verification, JWT signing/verification,
input validation (11 automated tests, all passing — see
`docs/LEARNING_JOURNAL.md`), and that the server fails fast with a clear 503
instead of hanging when the database isn't connected. What's still unverified
until you do it: an actual register → login → `/me` round trip against a real
database.

## 1. Create a free MongoDB Atlas cluster

1. Go to [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) and sign up (free).
2. Create a new **free M0 cluster** (any cloud provider/region close to India, e.g. Mumbai).
3. Under **Database Access**, create a database user with a username and a
   strong password (click "Autogenerate Secure Password" and save it somewhere
   safe — you'll need it in step 3 below).
4. Under **Network Access**, add an IP entry. For development, "Allow access
   from anywhere" (`0.0.0.0/0`) is the simplest option — Atlas still requires
   the correct username/password, so this alone doesn't expose your data, but
   tighten it later for production.
5. Click **Connect** → **Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

## 2. Configure your local `.env`

In your local clone (not here — this is for your machine), inside `backend/`:

```bash
cp .env.example .env
```

Open `backend/.env` in VS Code and fill in:

```
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/renuka?retryWrites=true&w=majority
```

(Note the `/renuka` added before the `?` — that names the database "renuka"
inside your cluster; Atlas creates it automatically on first write.)

Generate a real `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Paste the output as `JWT_SECRET=...` in `.env`.

**Never commit `.env`** — it's already in `.gitignore`, and never paste its
contents into our chat either, since it contains real credentials.

## 3. Run it and confirm the connection

```bash
cd backend
npm install
npm run dev
```

You should see both:
```
MongoDB connected
Renuka Enterprises backend listening on http://localhost:5000
```

If instead you see `MongoDB connection failed: ...`, double check the
username/password and that Network Access allows your IP.

## 4. Test the actual auth flow

With the backend running, in a **second** PowerShell terminal:

```bash
curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d "{\"name\":\"Shivaji Jadhav\",\"email\":\"owner@example.com\",\"mobile\":\"9860382531\",\"password\":\"testpassword123\"}"
```

Expected: a `201` response with a `user` object and a `token`.

```bash
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"owner@example.com\",\"password\":\"testpassword123\"}"
```

Expected: `200` with a fresh `user` + `token`.

```bash
curl http://localhost:5000/api/auth/me -H "Authorization: Bearer PASTE_TOKEN_HERE"
```

Expected: `200` with your user profile (no password hash in the response).

Also try registering the same email twice — expect a `409` error, and try
logging in with a wrong password — expect a generic `401 Invalid email or
password` (not a hint about which field was wrong).

## 5. Promoting yourself to "admin" (manual, until Phase 9)

There's no admin dashboard yet (that's Phase 9), so for now:

1. In Atlas, go to your cluster → **Browse Collections** → `renuka` database → `users` collection.
2. Find your user document and edit its `role` field from `"customer"` to `"admin"`.
3. Log in again (step 4) to get a fresh token carrying the new role — the old
   token still has the old role baked in until it's reissued.

Tell me once you've run through this and it works (or if something errors) —
if something doesn't work, paste the exact error and I'll help debug it.
