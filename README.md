# Manoj Bhandari — Papercraft Portfolio

A scroll-driven 3D portfolio built with React, Three.js (React Three Fiber) and Framer Motion.
The scene has four worlds (jungle, mountain, sea, sky), a paper-cut traveller with selectable
body, dress, gesture and ride, and a scrolling story of projects and skills.

## Requirements

- Node.js 20 or newer (see `.nvmrc`)
- Yarn 1 or npm

## Run locally

```bash
yarn install        # or: npm install
yarn dev            # http://localhost:5173
```

## Build for production

```bash
yarn build          # output in dist/
yarn preview        # serve dist/ on http://localhost:4173
```

## Deploy

The output is a static site in `dist/`, so any static host works.

- **Vercel / Netlify:** connect the repository. Build command `yarn build`, output directory `dist`.
- **GitHub Pages:** build, then publish `dist/`. If the site lives in a subfolder, set
  `base: "/your-repo-name/"` in `vite.config.js` first.
- **Any server:** upload the contents of `dist/`.

## Where to edit content

| What | File |
| --- | --- |
| Email, social links, background music | `src/config.js` |
| Projects and skills | `src/data/portfolio.js` |
| Scene colours (jungle, mountain, sea, sky) | `src/data/scenes.js` → `THEMES` |
| Bodies, dresses, rides, gestures | `src/data/scenes.js` |
| Character drawing | `src/components/PaperTraveller.jsx` |
| Rides (bike, horse, vehicle) | `src/components/Rides.jsx` |
| Scenery for mountain, sea and sky | `src/components/Sets.jsx` |
| Jungle scenery and scene layout | `src/components/PaperWorld.jsx` |
| Story text and chapters | `src/components/PaperStory.jsx` |
| Page layout and picker styles | `src/index.css` |

## Notes

- The 3D scene is the heaviest part of the page. It runs fine on modern phones, but very old
  devices may stutter. Lower `Particles` counts in `Sets.jsx` if needed.
- Background music starts only if the browser allows autoplay. Visitors can turn it on with
  the sound button.
# ManojBhandari



<img width="1470" height="956" alt="image" src="https://github.com/user-attachments/assets/98e22c0f-1a5c-4aa9-b95e-961f7fa3c4b2" />

<img width="1470" height="956" alt="image" src="https://github.com/user-attachments/assets/64d9d8b0-5be8-4bc6-b0a0-df6633fd9c4f" />

<img width="1470" height="956" alt="image" src="https://github.com/user-attachments/assets/9910bd5b-e6c8-42a9-8d2a-0aac83eb1754" />

