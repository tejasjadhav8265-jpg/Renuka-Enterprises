# Setting Up Google Sign-In (Phase 4)

> **Status: code complete, not yet tested.** Like MongoDB Atlas in Phase 3,
> this needs an account only you can create — there's no sandbox version of
> Google Cloud. This cloud session has built and unit-tested everything it
> can without one; the actual "click the button and sign in" test has to
> happen on your machine, once you've done the steps below.

## Why this step is on you, not me

Creating a Google Cloud OAuth Client ID requires signing in with your own
Google account in a browser — something this cloud session can't do on your
behalf. It's free and takes about 5 minutes.

## What you're creating, in plain terms

A "Client ID" is just a public identifier that tells Google "this specific
website is allowed to ask you to sign people in." It's not a secret — it's
even visible in your browser's page source once the Google button loads.
(Some OAuth setups also use a "Client Secret," but the button-based sign-in
this app uses doesn't need one.)

## Steps

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and
   sign in with your Google account.
2. If you don't already have a project, create one (top-left project
   dropdown → "New Project"). Name it something like "Renuka Enterprises".
3. In the left sidebar, go to **APIs & Services → OAuth consent screen**.
   - User type: **External**.
   - Fill in the required fields: app name ("Renuka Enterprises"), your
     support email, developer contact email.
   - You can leave it in "Testing" mode for now — that's fine for
     development; only add real customers as "test users" or publish it
     later when you're ready to launch.
4. Go to **APIs & Services → Credentials → Create Credentials → OAuth
   client ID**.
   - Application type: **Web application**.
   - Name: anything, e.g. "Renuka Enterprises Web".
   - **Authorized JavaScript origins**: add `http://localhost:5173` (your
     local frontend's address). Add your real domain here too, once you
     have one.
   - Leave "Authorized redirect URIs" empty — this app's sign-in button
     doesn't use redirects.
   - Click **Create**.
5. Google shows you a **Client ID** — a long string ending in
   `.apps.googleusercontent.com`. Copy it.
6. Paste that same Client ID into **two** places:
   - `frontend/.env` → `VITE_GOOGLE_CLIENT_ID=`
   - `backend/.env` → `GOOGLE_CLIENT_ID=`
7. Restart both `npm run dev` processes (frontend and backend) so they pick
   up the new `.env` values.
8. Open `http://localhost:5173/register` — the "Google Sign-In isn't
   configured yet" placeholder should now be replaced by the real "Sign in
   with Google" button.
9. Click it, choose your Google account, and confirm you land on
   `/verify-account` (or `/` if your Google account's email happened to
   already match a verified existing account) with your name shown in the
   header.

## What to expect the first time

- A brand-new Google sign-in creates an account with your Google name and
  email (trusted as already verified — Google says so, so we don't make you
  prove it again via OTP), but **no mobile number yet** — Google doesn't
  reliably share phone numbers. You'll be asked to add one on
  `/verify-account`, then verify it via OTP, before your account becomes
  fully "active".
- If you've registered that same email with a password before and verified
  it, your existing account gets Google linked to it automatically instead
  of creating a duplicate.

Tell me once you've done this and clicked the button — paste whatever
happens (success, or any error) and I'll help debug it, same as Atlas.
