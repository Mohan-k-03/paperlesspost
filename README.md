# Paperlesspost

## Run locally

1. Install Node.js 20.19 or newer and start a local MongoDB instance, or use a MongoDB Atlas connection string.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your connection string. Keep `.env` private.
3. Install dependencies with `npm install`.
4. In one terminal run `npm run dev:api`; in another run `npm run dev`.
5. Open the Vite URL shown in the terminal.

The API listens on `127.0.0.1:3001`, and Vite proxies `/api` requests to it. Custom designs published into the invitation grid are stored in the `invitation_designs` collection. Existing built-in templates remain in the frontend.

## API

- `GET /api/health` checks that the API started successfully.
- `GET /api/designs` lists saved custom designs.
- `PUT /api/designs/:slotId` creates or updates a custom slot design.
- `DELETE /api/designs/:slotId` clears a custom slot.

The API is intended for local development and has no user authentication. Do not expose it publicly until authentication and authorization have been added.

[![Architecture diagram of mohan-k-03/paperlesspost](https://gitdiagram.com/mohan-k-03/paperlesspost/diagram.png)](https://gitdiagram.com/mohan-k-03/paperlesspost?utm_source=readme&utm_medium=picture)

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/mohan-k-03/paperlesspost?utm_source=readme&utm_medium=badge)
