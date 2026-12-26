# Stowaway

A pass-and-play social deduction game for 3–12 people on one phone. Everyone gets the same secret word — except the Stowaway. Give one-word hints, then vote out the fake.

No backend, no accounts, no network calls. Game state and scores live in the browser's `localStorage`, and the app installs as an offline PWA.

## How to play

1. **Crew Manifest** — type in 3 to 12 names. Pick a category: Mixed Cargo, Food, Animals, School, Movies, FTC Robotics, or Places.
2. **Stowaway card mode**
   - **Blank Card** — the Stowaway sees a contraband tag: *YOU ARE THE STOWAWAY*. They know they are it, but not the secret word.
   - **Decoy Word** — the Stowaway gets a related but different word and does not know they are the Stowaway.
3. **Pass the phone** — a cover screen shows the next player's name. They press and hold **HOLD TO OPEN** until the hazard bar fills to see their cargo tag, then tap **HIDE & PASS**. The card leaves the screen at once and the next cover appears.
4. **Table Talk** — starting with player 1, everyone says ONE word about the secret word. Never say the word itself.
5. **Vote** — the group taps one name and seals the vote.
6. **Crate Opened** — see who the Stowaway was, the real word, what the Stowaway's card said, the verdict, and the updated crew log.
7. **Next Round** — keeps the same players and settings. The Stowaway is chosen at random from the players who have been Stowaway the fewest times, and never the same player twice in a row. Words do not repeat until the category runs out.

## Scoring

- If the group accuses the real Stowaway: **Crew wins** and every other player gets +1 Crew win.
- If the group accuses someone else: **Stowaway wins** and the Stowaway gets +1 Stowaway win.

The Crew Log shows rounds sealed plus Crew wins and Stowaway wins per player. Scores survive reloads and offline play. **Reset Crate** wipes crew and scores after a second tap.

## Run locally

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build (dist/)
npm run preview   # serve the production build
npm run icons     # regenerate public/icons/*.png and public/favicon.svg
```

App icons are generated from vector art by `scripts/make-icons.mjs`, and that script runs automatically before `dev` and `build`.

Open the printed URL. For the installable PWA and offline mode, use the production build (`npm run preview`) or the deployed site. A mid-round reload intentionally returns to the manifest; active rounds are never written to storage, so a revealed card cannot come back after a refresh.

## Tech

- Vite + React + TypeScript
- `vite-plugin-pwa` (Workbox service worker, web app manifest)
- `sharp` (build-time PNG icon generation, see `scripts/make-icons.mjs`)
- Bundled fonts via Fontsource: Stardos Stencil, Barlow Condensed, IBM Plex Mono
- No routing, no backend, no analytics

## Look

Charcoal crate surface, safety-orange accents, black/yellow hazard tape, stencil lettering, stamped labels, crate IDs, and barcodes. The crew card is a dark cargo tag; the blank Stowaway card is a bright contraband tag that slides in like it was smuggled into the crate.
