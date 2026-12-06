<div align="center">

<img src="client/public/brand/logo-mark.svg" alt="CollabBoard logo" width="72" height="72" />

# CollabBoard

**A realtime collaborative whiteboard: open a room, share the code, and sketch, chat and talk together.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-20.19%2B-339933?logo=nodedotjs&logoColor=white)

<br />

<img src="client/public/screenshots/00-cover-2400x1350.png" alt="CollabBoard preview: home page, shared whiteboard and mobile layout" width="100%" />

</div>

---

## Table of contents

- [Overview](#overview)
- [Preview](#preview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [Screens](#screens)
- [REST API](#rest-api)
- [Realtime events](#realtime-events)
- [How it works](#how-it-works)
- [Deployment](#deployment)
- [Security notes](#security-notes)

## Overview

CollabBoard is a shared whiteboard for sketching, planning and sharing ideas in room-based workspaces. Anyone can create
a room in one click, send the room code to teammates and start drawing side by side, with no sign-up. Everyone in the
room sees changes, live cursors and chat messages instantly, and can optionally talk over built-in voice chat.

The repository holds both halves of the app: a React 19 single-page frontend in `client/` and an Express 5 + Socket.IO
backend in `server/`. A small root `package.json` installs both and runs them together with one command.

## Preview

### Start or join a room

The landing page creates a new board with one click, or joins an existing one by pasting a room code.

<p align="center">
  <img src="client/public/screenshots/01-home.png" alt="Home page with a room code field" width="85%" />
</p>

### The whiteboard

A full-screen canvas with a floating toolbar, live collaborator cursors, the room code with a copy button and the number
of people in the room.

<p align="center">
  <img src="client/public/screenshots/02-board.png" alt="Shared whiteboard with live cursors" width="85%" />
</p>

### Chat and voice

Open a room chat overlay without leaving the board, or join the room's voice chat and see who is speaking.

<table>
  <tr>
    <td width="50%"><img src="client/public/screenshots/03-chat.png" alt="Room chat overlay" /><br /><sub><b>Room chat</b></sub></td>
    <td width="50%"><img src="client/public/screenshots/04-voice.png" alt="Voice chat controls with a speaking indicator" /><br /><sub><b>Voice chat</b></sub></td>
  </tr>
</table>

### Tools and mobile

Pick fonts, text sizes, stroke widths, colors and shapes from the toolbar. The layout also works on a phone.

<table>
  <tr>
    <td width="50%"><img src="client/public/screenshots/05-text-tools.png" alt="Text tool with the size slider open" /><br /><sub><b>Text tools</b></sub></td>
    <td width="50%" align="center"><img src="client/public/screenshots/06-mobile-board.png" alt="Whiteboard on a phone" height="360" /><br /><sub><b>Mobile</b></sub></td>
  </tr>
</table>

## Features

- **Rooms with codes:** create a room or join one by pasting its code. Room codes are short random IDs, and no account
  is needed.
- **Drawing tools:** pencil, line, rectangle, ellipse, triangle, diamond and arrow, with a color palette, a custom color
  picker and stroke widths from 1 to 12 px.
- **Text:** add text with a choice of fonts and sizes from 10 to 72 px.
- **Select and move:** pick any item and drag it by its full selection area.
- **Eraser:** click anywhere inside an item to remove the whole item.
- **Undo and redo:** step back and forth, and the result is synchronized with everyone in the room.
- **Live cursors:** see every collaborator's pointer moving on the board.
- **Room chat:** a chat overlay that keeps the last 100 messages for the room.
- **Voice chat (optional):** join with one click, mute yourself, and see who is speaking. Audio goes directly between
  browsers (WebRTC).
- **Save and load:** save the board and it comes back when the room is opened again.
- **Flexible storage:** uses MongoDB when configured and falls back to in-memory storage when it is not.
- **Responsive:** works on desktops, tablets and phones.

## Tech stack

| Area      | Technology                                                                              |
| --------- | --------------------------------------------------------------------------------------- |
| Frontend  | React 19, Vite 8, Zustand, Tailwind CSS 3, Canvas API, Socket.IO client, React Router, Lucide icons |
| Backend   | Node.js 20+, Express 5, Socket.IO, Mongoose, CORS, dotenv                               |
| Database  | MongoDB (optional for local development)                                                |
| Voice     | WebRTC peer connections, with Socket.IO used for signaling                              |
| Tooling   | ESLint, Nodemon, Concurrently                                                           |

## Getting started

### Requirements

- Node.js 20.19 or newer (the backend needs 20+, Vite 8 needs 20.19+)
- npm
- MongoDB, only if you want data to survive a server restart

### Installation

```bash
# 1. Clone the repository and go into it
git clone https://github.com/abmdevx/collabboard.git
cd collabboard

# 2. Install everything (root, server and client)
npm install

# 3. Create your environment files
cp server/.env.example server/.env
cp client/.env.example client/.env

# 4. Start the backend and the frontend together
npm run dev
```

On Windows PowerShell, use `copy server\.env.example server\.env` and `copy client\.env.example client\.env`.

The web app is now available at **http://localhost:5173** and the API at **http://localhost:5000**. Open the app in two
browser tabs, create a room in one and paste its code in the other to see collaboration in action.

You can also run the two apps separately: `npm run dev` inside `server/` and inside `client/`.

## Environment variables

### `server/.env`

| Variable        | Default                 | Purpose                                                              |
| --------------- | ----------------------- | -------------------------------------------------------------------- |
| `PORT`          | `5000`                  | Port for the HTTP API and Socket.IO                                  |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Frontend origin that CORS allows                                     |
| `MONGO_URI`     | empty                   | Optional MongoDB connection string. If empty, in-memory storage is used |

For a local MongoDB, use:

```env
MONGO_URI=mongodb://127.0.0.1:27017/collab-whiteboard
```

With no `MONGO_URI` the server logs a warning and keeps everything in memory. That is fine for trying the app, but rooms,
drawings and chat are lost when the server restarts.

### `client/.env`

| Variable           | Default                     | Purpose                         |
| ------------------ | --------------------------- | ------------------------------- |
| `VITE_API_URL`     | `http://localhost:5000/api` | Base URL of the REST API        |
| `VITE_SOCKET_URL`  | `http://localhost:5000`     | Socket.IO server URL            |

Vite only exposes variables that start with `VITE_` to the browser, so never put secrets in the client file.

## Available scripts

### Repository root

| Command         | What it does                                         |
| --------------- | ---------------------------------------------------- |
| `npm install`   | Install the root, `server/` and `client/` packages   |
| `npm run dev`   | Run the backend and the frontend together            |
| `npm run build` | Create a production build of the frontend            |
| `npm start`     | Start the backend with Node                          |

### `client/`

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the Vite dev server            |
| `npm run build`   | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally   |
| `npm run lint`    | Lint with ESLint                     |

### `server/`

| Command       | What it does                            |
| ------------- | --------------------------------------- |
| `npm run dev` | Start with Nodemon (reloads on changes) |
| `npm start`   | Start with Node                         |

## Project structure

```text
.
├── README.md
├── package.json                  # Root scripts: install, dev, build, start
├── client/                       # React + Vite frontend
│   ├── public/
│   │   ├── brand/                # Logo files
│   │   └── screenshots/          # Images used in this README
│   ├── vercel.json               # Single-page app rewrite for Vercel
│   └── src/
│       ├── canvas/               # WhiteboardCanvas: drawing and pointer interactions
│       ├── components/           # Toolbar, ChatPanel, VoiceControls, CursorLayer, Logo
│       ├── hooks/                # useRoomSocket, useVoiceChat
│       ├── pages/                # HomePage, CanvasPage
│       ├── socket/               # Socket.IO client setup
│       ├── store/                # Zustand board state (useBoardStore)
│       ├── utils/                # Element creation and geometry helpers
│       ├── App.jsx               # Routes
│       └── main.jsx              # Entry point
└── server/                       # Express + Socket.IO backend
    └── src/
        ├── config/               # Environment values and MongoDB connection
        ├── controllers/          # Room and canvas request handlers
        ├── middleware/           # 404 and error handlers
        ├── models/               # Mongoose Room and CanvasState schemas
        ├── routes/               # REST routes, mounted under /api
        ├── services/             # Shared room and canvas logic
        ├── socket/               # Event names and room, canvas, chat and voice handlers
        ├── utils/                # Room IDs and in-memory store
        ├── app.js                # Express app
        └── server.js             # HTTP server, Socket.IO and startup
```

More detail is in [`client/README.md`](client/README.md) and [`server/README.md`](server/README.md).

## Screens

| Screen | Route            | What it does                                                           |
| ------ | ---------------- | ---------------------------------------------------------------------- |
| Home   | `/`              | Create a new room or join one with a code                             |
| Board  | `/room/:roomId`  | The shared whiteboard with toolbar, cursors, chat and voice            |

Any other address redirects to the home page.

## REST API

All endpoints are under `/api`.

| Method | Endpoint            | Purpose                                      |
| ------ | ------------------- | -------------------------------------------- |
| `GET`  | `/health`           | Check that the server is running             |
| `POST` | `/room/create`      | Create a room and return its `roomId`        |
| `GET`  | `/room/:roomId`     | Get a room's users and chat history          |
| `POST` | `/canvas/save`      | Save the board elements for a room           |
| `GET`  | `/canvas/:roomId`   | Load the saved board elements for a room     |

## Realtime events

The frontend and backend talk over Socket.IO for room membership, board synchronization, cursors, chat and voice
signaling.

| Area   | Client sends                                  | Server broadcasts                                   |
| ------ | --------------------------------------------- | --------------------------------------------------- |
| Room   | `JOIN_ROOM`                                   | `USER_JOINED`, `USER_LEFT`                          |
| Board  | `SCENE_CHANGE`, `CLEAR_CANVAS`                | `SYNC_SCENE`, `SYNC_CLEAR`                          |
| Cursor | `CURSOR_MOVE`                                 | `SYNC_CURSOR`                                       |
| Chat   | `SEND_CHAT_MESSAGE`                           | `SYNC_CHAT_MESSAGE`, `SYNC_CHAT_HISTORY`            |
| Voice  | `VOICE_JOIN`, `VOICE_LEAVE`, `VOICE_SIGNAL`, `VOICE_ACTIVITY` | `VOICE_PARTICIPANTS`, `VOICE_USER_JOINED`, `VOICE_USER_LEFT`, `VOICE_SIGNAL`, `VOICE_ACTIVITY` |

The server also understands per-item events (`DRAW`, `UPDATE_ELEMENT`, `DELETE_ELEMENT`, `UNDO`, `REDO`). See
[`server/README.md`](server/README.md) for the full list.

## How it works

- **Rooms:** creating a room returns an 8-character code. Opening `/room/<code>` joins that room's Socket.IO channel, and
  the server immediately sends the current board and the chat history to the new arrival.
- **Board sync:** every change is stored as a list of simple elements (type, position, size, color, stroke width, text).
  The browser sends the whole scene to the server, throttled to about every 120 ms, and the server saves it and
  forwards it to everyone else in the room. The most recent update wins, which keeps the logic simple.
- **Drawing:** the board is a single HTML canvas drawn with the Canvas API. Local state lives in a small Zustand store,
  which also keeps the undo and redo history.
- **Cursors:** pointer positions are sent about every 60 ms and shown as labeled cursors for each collaborator.
- **Chat:** messages are trimmed, stored for the room (the last 100) and broadcast to everyone, including the sender.
- **Voice:** the server only relays WebRTC signaling messages. Audio then flows directly between browsers using Google's
  public STUN servers. Speaking activity is shared so the room can see who is talking.
- **Storage:** when `MONGO_URI` is set, rooms and boards are saved in MongoDB. Without it, an in-memory store is used and
  nothing survives a restart.

## Deployment

- **Frontend:** set `VITE_API_URL` and `VITE_SOCKET_URL` to the public backend URLs, then run `npm run build` and serve
  `client/dist` as static files. The included `client/vercel.json` rewrites every path to `index.html`, so deep links such
  as `/room/<code>` work on Vercel. On other hosts, add the same single-page app fallback.
- **Backend:** run `npm start` inside `server/` on a host that supports long-lived WebSocket connections. Set `PORT`,
  `CLIENT_ORIGIN` (your deployed frontend origin) and `MONGO_URI` (a managed MongoDB such as Atlas) if you need persistence.

## Security notes

- Never commit real MongoDB credentials or `.env` files. Commit only the `.env.example` templates.
- Set `CLIENT_ORIGIN` to your deployed frontend origin in production, because it controls which site may call the API.
- There are no accounts: anyone who has a room code can join and edit that room, so treat codes like private links.