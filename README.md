# coup-client

License Rights: https://github.com/Cheneth/coup-online

React + TypeScript client, built with [Vite](https://vite.dev/).

## Setup

Requires Node.js 22.22.2+, 24.15+ or 26+.

1. `npm install`
2. Copy `.env.example` to `.env` and set `REACT_APP_BACKEND_URL` to the URL of
   the [coup-server](https://github.com/f3gomes/coup-server), without a
   trailing slash.

## Available Scripts

- `npm start`: runs the app in development mode at http://localhost:3000.
- `npm run build`: checks the types and builds for production to `build`.
- `npm run preview`: serves the production build locally.
- `npm test`: runs the tests with Vitest, in watch mode.
- `npm run lint`: runs oxlint.
- `npm run typecheck`: checks the types only.
