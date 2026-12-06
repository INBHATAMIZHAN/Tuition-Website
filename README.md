# Inba Tutorial Academy

**Learning Begins with Knowledge**

A responsive website for Inba Tutorial Academy (1st – 5th Standard).

## Pages
- **Home** – hero with the academy quote, focus areas, rotating education quotes and a **View Student Profile** button.
- **Tree of Knowledge** (`/dashboard`) – every student is a portrait hanging on the tree; tap one to open the profile.
- **Student Profile** (`/student/:id`) – attendance, strengths, focus areas, recent report and monthly fee status.
- **New Joining** (`/admission`) – admission form for new students.

## Tech
TanStack Start + React, Tailwind CSS v4, Firebase Authentication, Firestore, Storage, and Analytics.

## Run locally
```bash
npm install   # or: bun install
npm run dev
npm run build
```

## Deploy to Vercel
Vercel builds use Nitro's Vercel preset to package the server-rendered app and its static assets. Leave Vercel's Output Directory override unset; the build does not produce a static-only `dist` directory.
