# GlobalConnect

GlobalConnect is a simple real-time chat application inspired by Omegle. It provides two main experiences:

- Public Chat — a shared room where all connected users can send messages visible to everyone.
- Random Chat — pairs two strangers into a private one-on-one room to chat and move to the next stranger.

This repository contains a Node.js + Socket.IO server and a React (Vite) client with Tailwind styling.

## Features

- Real-time public chat using Socket.IO
- Anonymous random 1:1 chat pairing with "Next" to find a new partner
- Lightweight, single-file server and simple React UI

## Technologies

- Server: Node.js, Express, Socket.IO, dotenv, cors
- Client: React, Vite, React Router, socket.io-client, Tailwind CSS
- Dev tooling: nodemon (server), concurrently (root) and vite (client)

## Screenshots

- Home view: `screenshots/Home.png`
- Public Chat: `screenshots/Public-Chat.png`
- Random Chat (examples): `screenshots/Random-Chat-1.png`, `screenshots/Random-Chat-2.png`

![Home](./screenshots/Home.png)
![Public Chat](./screenshots/Public-Chat.png)
![Random Chat 1](./screenshots/Random-Chat-1.png)
![Random Chat 2](./screenshots/Random-Chat-2.png)

## Prerequisites

- Node.js (v16+ recommended) and npm installed
- (Optional) Git to clone the repository

## Quick start — development

1. Clone the repo (if you haven't already):
    ```powershell
	git clone <repo-url>
	cd global-connect
    ```

2. Install root and workspace dependencies:

	# install root dev tools

    ```powershell
	npm install

	# install server deps
	cd server; npm install; cd ..

	# install client deps
	cd client; npm install; cd ..
    ```

3. Start both server and client concurrently from the repository root:

    ```powershell
	npm run dev
    ```

This will:

- start the server (nodemon) with the `server` package script which runs `index.js` (default port 5000)
- start the Vite dev server for the React client (default port 5173)

Open your browser at http://localhost:5173

## Available npm scripts

From the repository root:

- `npm run dev` — run both server and client concurrently

From `server/`:

- `npm run dev` — start the server using `nodemon index.js`

From `client/`:

- `npm run dev` — start Vite dev server
- `npm run build` — build the production client
- `npm run preview` — preview the built client

## Environment variables

The server supports the following environment variables via a `.env` file at `server/.env` (optional):

- PORT — port for the server (default: 5000)
- CLIENT_ORIGIN — allowed origin for CORS and Socket.IO (default: http://localhost:5173)

Example `server/.env`:

```
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

For the client, you can set `VITE_SERVER_ORIGIN` in `client/.env` to point the client to a running server URL (defaults to `http://localhost:5000`). Example `client/.env`:

```
VITE_SERVER_ORIGIN=http://localhost:5000
```

## Production / Build notes

1. Build the client:

    ```powershell
	cd client
	npm run build
    ```

2. Serve the `dist/` directory using any static host (Netlify, Vercel, nginx, etc.).

If you want the Node server to also serve the built client, you can add a static file middleware in `server/index.js` that points to the client `dist` folder and set the server to serve index.html for unknown routes. This repo currently keeps server and client separate for clarity.

## Project structure

- `/server` — Express + Socket.IO server (main entry `server/index.js`)
- `/client` — React app built with Vite (source in `client/src`)
- `/screenshots` — example screenshots used in this README

## How Random Chat pairing works (brief)

The server keeps a queue (`waitingUsers`) of sockets looking for a partner. When two compatible sockets are available, the server creates a temporary room and joins both sockets. Messages are emitted to that room only. On disconnect or when a user clicks "Next", the room is left and the other user is notified.

## Contributing

Contributions are welcome. Typical changes you might open PRs for:

- UI improvements and accessibility
- Better matching logic (filters, interests)
- Moderation features (report/block) and abuse protection
- Tests and CI

When opening a PR, please include a short description and, when relevant, a screenshot.



## Acknowledgements

Inspired by public chat and random stranger chat experiences such as Omegle.