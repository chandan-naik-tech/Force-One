# Force One — personal garage website

```
force-one/
├─ start.js · start.bat · start.sh   ← one-command launcher
├─ backend/    Node + Express API, Neon PostgreSQL database, media storage (.env lives here)
└─ frontend/   React + Vite + Tailwind + Framer Motion           (.env lives here)
```

## Run it
Needs only [Node 20+](https://nodejs.org).

| System | Command |
|---|---|
| Windows | double-click `start.bat` |
| Mac / Linux | `./start.sh` |
| Any | `node start.js` |

First run installs dependencies, creates `backend/.env`, connects to Neon PostgreSQL (creating tables and pre-filling the Force One data automatically) and opens the site.
The terminal then prints a **connection summary** (website, admin URL, database, storage status). `Ctrl+C` stops everything.
Production-style run (backend serves the built site on one port): `node start.js --prod`.

Admin: `/admin` — email and password are `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env` (change them).

## Configuration
- `backend/.env` — `DATABASE_URL` (Neon PostgreSQL connection string), JWT secret, admin login, storage (S3). Template: `backend/.env.example`.
- `frontend/.env` — `VITE_API_TARGET`, where the dev server forwards `/api` and `/uploads`.

## Storage
All images and videos are located in `frontend/public/uploads/` so they are bundled with the frontend build and visible when hosting the website (whether hosted as a static site or served by Node). With `S3_BUCKET` empty, local uploads go directly to `frontend/public/uploads`. For cloud storage, set the `S3_*` values (Cloudflare R2, AWS S3, Backblaze B2, Supabase) so media lives outside your app and survives every redeploy.
Videos upload straight from the browser to the bucket, so add a CORS rule: origins = your site, methods = `PUT`, headers = `*`.

## Deploy
Any Node host (e.g. Render, Railway, Fly.io): set `DATABASE_URL` to your **Neon PostgreSQL** connection string and configure the rest of the `backend/.env` values as environment variables (`NODE_ENV=production`), then run `npm run build` and `npm run serve`.
On startup, the backend automatically initializes the PostgreSQL schema and seeds all Force One data if the database is empty. Express serves the built frontend, so there is a single origin and no CORS.

## Logo
`frontend/public/logo.png` is the default badge (loader, nav, footer, page transitions, tilt badge). Admin → Settings can upload a replacement.

## Editing everything
Admin → **Vehicle** (all facts, launch info, dimensions), **Variants** (EX / SX / LX), **Features**, **Hero**, **Page text** (section titles and show/hide toggles),
**Gallery / Videos / Journey / Memories / Services**, **About**, **Settings** (logo, social links) and **Account** (change password; `ADMIN_PASSWORD` is only used the first time).

## Admin access
A **🔒 Admin** button sits in the top navigation (and in the footer / mobile menu) → `/admin`. After signing in, the nav shows **Dashboard**, every home-page section gets an **Edit this section** chip, and a floating bar offers **Add photos / Add videos / Dashboard / Sign out**.

## 3D view
`/3d` and the "Explore in 3D" home section show a built-in 3D Force One (drag to rotate, view presets, lights, paint preview, info hotspots). It is a model built from the published dimensions and the profile of the real vehicle — not a scan.
To use a better model, export a `.glb` and upload it in Admin → Settings → "Custom 3D model". (If your storage bucket is cloud-hosted, allow `GET` from your site origin in its CORS rules.)

## The car drawing
The hero and the Dimensions section use `frontend/public/car-blueprint.webp` (transparent line art) and `frontend/public/car-fill.webp` (its body silhouette, used for the light-blue tint). The Force emblem on the grille is your uploaded logo, drawn over the artwork.
To use a **photo or video** in the hero instead, set it in Admin → Hero; it replaces the drawing.
