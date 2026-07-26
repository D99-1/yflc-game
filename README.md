# VECTOR

VECTOR is a browser-based pixel-art financial life simulator for YFLC. The player
has eight fast weeks to build a stable independent life through work, groceries,
bills, relationships, study, savings, debt, and unexpected events.

Each week follows a clear loop: choose a strategy, make two town moves, settle
the bills, respond to a surprise, and unlock one financial concept. Decisions
also reveal one of five non-judgemental financial types: Planner, Protector,
Builder, Balancer, or Improviser.

## Prototype stack

- Next.js + React + TypeScript, with Vite/vinext for portable deployment
- Phaser 3 for the town, movement, and interaction layer
- Zustand with local-storage persistence
- Tailwind CSS plus a custom pixel-art interface system
- Tiled-compatible object map at `public/maps/town.tmj`
- Data-driven events at `game-data/events.json`
- Missions, concepts, and financial-type rules at `game-data/game-rules.ts`

## Run locally

Use Node 22 or newer.

```bash
npm install
npm run dev
```

## Deploy to Netlify

The included `netlify.toml` uses Netlify’s current Next.js support. Connect the
repository in Netlify and deploy; no environment variables or database are
required for this prototype. Player saves remain on the current device.

## Content extension

New weekly scenarios can be added to `game-data/events.json`. New buildings are
declared in the Tiled map and paired with actions in
`game-data/locations.ts`. Missions and financial-type mappings live in
`game-data/game-rules.ts`. The score is calculated across budgeting, resilience,
savings, debt management, and planning in `lib/game-store.ts`.
