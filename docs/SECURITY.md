# Security Review (Phase 12)

This is a record of a real security review of the backend — what was found, what was
fixed, what was looked at and deliberately left alone, and why. The goal was never to
"add security" in the abstract; it was to find concrete, exploitable problems in *this*
app and fix the ones that matter.

## What was found and fixed

### 1. ReDoS via unescaped regex in the product search filter (critical)

`GET /api/products?brand=...` is public — no login required. Before this phase,
`productService.listProducts()` built a MongoDB regex filter directly from that query
parameter:

```js
if (brand) filter.brand = new RegExp(`^${brand}$`, "i");
```

A string like `brand` isn't just text to a regex engine — characters like `(`, `+`, `*`
are instructions. A crafted value such as `(a+)+$` is a classic "catastrophic
backtracking" pattern: tested against this repo's own Node engine, matching that pattern
against a 36-character non-matching string took **over 10 seconds** (and grows
exponentially with input length — 40 characters would take minutes). Since this filter
reaches MongoDB's own regex engine, an attacker wouldn't even need a logged-in account:
one HTTP GET request could tie up query execution and degrade the site for every real
customer. This is ReDoS — ironically a "denial of service," the opposite of what a
rate limiter defends against (see below).

**Fix**: `backend/src/utils/regex.js` adds `escapeRegExp()`, which escapes every
regex-special character so user input can only ever match itself literally. Applied in
`productService.listProducts()`. Verified: the same malicious pattern now resolves in
2ms instead of hanging. Unit-tested in `regex.test.js`, including a test that runs the
exact ReDoS pattern end-to-end and confirms it behaves as inert literal text.

### 2. Stack traces leaking to unauthenticated clients (high)

Before this phase, a malformed JSON body (`curl -d '{bad json'`) returned Express's
default HTML error page — which included the **full server stack trace with absolute
file paths**:

```
SyntaxError: Expected property name or '}' in JSON at position 1
    at parse (/home/.../node_modules/body-parser/lib/types/json.js:93:21)
    ...
```

Anyone could trigger this with one request, no auth needed. It's not catastrophic on
its own, but it hands an attacker exact file paths and dependency versions for free —
information that should never leave the server.

**Fix**: `backend/src/middleware/errorHandler.js` adds two pieces:
- `jsonParseErrorHandler` — catches body-parser's JSON syntax errors specifically and
  returns a clean `{ "error": "Invalid JSON in request body." }`.
- `finalErrorHandler` — a last-resort catch-all for anything no controller's own
  try/catch handled. Logs the real error server-side (`console.error`), but the client
  only ever sees a generic `{ "error": "Something went wrong. Please try again." }` —
  never a stack trace, file path, or raw database error string.

Both are wired in `app.js`, after all routes (Express convention: error-handling
middleware — the ones with 4 arguments — only runs when something calls `next(err)`).

### 3. No brute-force defense on login/register (medium)

OTP already rate-limits itself per identifier (`otpService.js` — max 5 sends/hour, 60s
resend cooldown, max 5 wrong-code attempts before a code is dead). Password login had
nothing: an attacker could try passwords against a known email as fast as the network
allowed, with zero friction.

**Fix**: `backend/src/middleware/rateLimiters.js` adds two limiters built on
`express-rate-limit`:
- `generalLimiter` — a loose backstop on every `/api/*` route (default 300
  requests/15 min per IP), generous enough that no real shopper should ever notice it.
- `authLimiter` — a tighter limit on `/api/auth/login` and `/api/auth/register`
  specifically (default 20/15 min per IP).

Both windows/limits are configurable via `RATE_LIMIT_WINDOW_MINUTES`,
`RATE_LIMIT_MAX_GENERAL`, `RATE_LIMIT_MAX_AUTH` (see `.env.example`) — same pattern as
Phase 4's `OTP_MAX_SENDS_PER_HOUR` etc. Live-tested: firing 8 login attempts with the
limit set to 5 returned `429 Too many attempts...` on attempts 6–8.

### 4. Missing security headers (medium)

The API sent no `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`,
`Strict-Transport-Security`, etc. — and leaked `X-Powered-By: Express`, telling any
visitor exactly what server technology to target.

**Fix**: `app.use(helmet())` in `app.js` — one line, Express's standard security-header
middleware. Verified via a live request that all the expected headers are now present
and `X-Powered-By` is gone.

### 5. JWT verification didn't pin its algorithm (low, defense-in-depth)

`jwt.verify(token, secret)` without an explicit `algorithms` option relies on the
`jsonwebtoken` library's own inference. That's currently safe here (a plain-string
secret only works with HMAC algorithms), but pinning it explicitly removes any doubt and
protects against a future refactor accidentally weakening it.

**Fix**: both `signToken()` and `verifyToken()` in `utils/jwt.js` now pass
`algorithm`/`algorithms: ["HS256"]` explicitly. Unit-tested: a hand-crafted token with
`alg: "none"` (the classic "no signature needed" forgery) is confirmed rejected.

### 6. Login didn't type-check its input before using it (low)

`loginUser({ email, password })` only checked truthiness, not type. A non-string
`email` (e.g. a JSON object instead of a string) would have thrown inside
`email.trim()` — not exploitable (Mongoose never saw it), but it produced a noisy
uncaught-looking error path instead of a clean validation error.

**Fix**: added explicit `typeof email !== "string"` / `typeof password !== "string"`
checks in `authService.loginUser()`, so malformed input is rejected with a clean `422`
the same way `registerUser()` already does via `validateRegistration()`.

## Reviewed and left as-is (with reasoning)

- **JWT stored in `localStorage`, not an httpOnly cookie** (`AuthContext.jsx`). This was
  already a documented, deliberate tradeoff from Phase 3 — a stolen token via XSS could
  be read directly, which an httpOnly cookie would prevent. This review specifically
  looked for an XSS vector that would make that risk real: no `dangerouslySetInnerHTML`,
  no `eval`/`new Function` anywhere in the frontend, and React escapes all rendered text
  by default. With no actual injection point found, rewriting the whole auth flow to
  cookie-based sessions (which would also need CSRF protection, since cookies are sent
  automatically) is a bigger change than the current risk justifies. Revisit if the app
  ever renders user-supplied HTML, or if a future XSS finding changes this.
- **CSRF** — not applicable as currently built. CSRF exploits a browser automatically
  attaching cookies/session state to a forged request; this app sends its JWT in an
  `Authorization: Bearer` header, which a forged cross-site request can't attach on its
  own. No fix needed unless the auth model changes to cookies (see above).
- **`npm audit`** — 0 vulnerabilities in both `frontend` and `backend` production
  dependencies. One pre-existing moderate finding showed up in `nodemon` (dev-only
  tooling, via a transitive `minimatch` dependency) — not shipped to production, not
  reachable by a remote attacker (it's a local file-watcher, not something that processes
  untrusted input), and `npm audit fix --force` would downgrade nodemon as a breaking
  change for no real-world benefit here. Left as-is; worth revisiting next time nodemon
  publishes a non-breaking update.
- **Database indexes / query shape** — reviewed all seven `.index()` calls across the
  models. `email`/`mobile`/`googleId` are enforced unique at the schema level (so the
  pre-check in `registerUser()` is a UX nicety, not the only defense — a genuine race is
  still caught by MongoDB itself and handled cleanly as a `409`, not a raw `E11000`
  error). Admin list endpoints already cap `limit` (`Math.min(limit, 200)`); the public
  product catalogue has no pagination, but at its current scale (a few dozen SKUs across
  5 brands, by design — see `PRODUCT_RESEARCH.md`) that's not a real performance risk.
  Nothing to change here.
- **Trust proxy / accurate client IPs behind a reverse proxy** — rate limiting here
  keys off `req.ip`, which is only accurate once the app is deployed behind a real
  reverse proxy (Render, etc.) with Express's `trust proxy` setting configured to match.
  Deferred to Phase 13 (Deployment), where the actual hosting setup is known — setting
  it wrong in the wrong direction can be its own vulnerability (letting an attacker spoof
  their IP via an `X-Forwarded-For` header), so it needs the real deployment topology to
  configure correctly, not a guess now.

## Deferred / explicitly out of scope for this pass

- Full penetration testing or a third-party audit — this was a focused internal review,
  not a substitute for one before real customer payments go live (Phase 13 territory).
- Automated security scanning in CI (e.g. `npm audit` as a CI gate) — no CI pipeline
  exists yet; revisit once Phase 13 sets one up.
- Load/performance testing under real concurrent traffic — the app has never had real
  traffic yet, so there's nothing to benchmark against. The query/index review above is
  the performance-relevant part of this phase, given the project's current pre-launch
  stage.

## How to live-verify this phase

1. `cd backend && npm install && npm run dev` — confirm it boots with no errors (the two
   new dependencies, `helmet` and `express-rate-limit`, installed cleanly).
2. Open the app normally and confirm browsing products, login, registration, cart, and
   checkout all still work exactly as before — this phase changes *defenses*, not
   behavior, so nothing user-facing should look different.
3. Optional, to see the fixes directly: `curl -i -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{bad json'`
   should now return a clean `{"error":"Invalid JSON in request body."}`, not an HTML
   page with a stack trace.
