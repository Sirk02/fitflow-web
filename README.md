# FitFlow Web

The FitFlow member site: the week's class schedule and bookings. Members book a class while it has
room, join its waitlist when it is full, and cannot book two classes that overlap (the same rules
as `booking-svc`). This demo runs in the browser only: classes come from `src/data.js` and the
member's bookings are kept in `localStorage`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local server with hot reload |
| `npm test` | Unit tests of the booking rules (Vitest) |
| `npm run lint` | ESLint |
| `npm run build` | Production build in `dist/` |

## Deploy

The pipeline is managed from TaskMate (CI/CD tab): every push to `main` runs lint, tests and the
build, and publishes to **staging** on GitHub Pages (`/fitflow-web/staging/`). The team leader
promotes that version to **production** (`/fitflow-web/`) from TaskMate. The staging site shows a
banner, and the footer shows the commit each environment is running.
