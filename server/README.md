# CollabBoard backend

> Part of the CollabBoard project. See the [main README](../README.md) for the full preview and project overview.

The API and realtime server for CollabBoard, built with Node.js, Express 5, Socket.IO and Mongoose. It creates rooms,
saves and loads whiteboards, and relays drawing, cursor, chat and voice-signaling events between everyone in a room.

## Highlights

- **Room API:** create a room and read its users and chat history
- **Board persistence:** save and load a room's board items
- **Realtime sync:** Socket.IO channels per room for board changes, cursors and chat
- **Voice signaling:** relays WebRTC messages so browsers can connect to each other directly
- **Optional database:** uses MongoDB when `MONGO_URI` is set and falls back to in-memory storage when it is not
- **Small and readable:** controllers, services, models and socket handlers each live in their own folder

## Requirements

Node.js 20 or newer. MongoDB is optional for local development.

## Getting started

Run these from the `server/` folder:

```bash
npm install
cp .env.example .env      # then adjust the values if needed
npm run dev               # http://localhost:5000
```

On Windows PowerShell, use `copy .env.example .env`. To run the backend together with the frontend, use `npm run dev`
from the repository root instead.

On startup the server begins listening, then tries to connect to MongoDB. If `MONGO_URI` is empty or the connection
fails, it logs a message and keeps running on the in-memory store.

## Environment variables

| Variable        | Default                 | Purpose                                                                    |
| --------------- | ----------------------- | -------------------------------------------------------------------------- |
| `PORT`          | `5000`                  | Port for the HTTP API and Socket.IO                                        |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Frontend origin that CORS allows, for both the REST API and Socket.IO      |
| `MONGO_URI`     | empty                   | Optional MongoDB connection string. If empty, in-memory storage is used    |

For a local MongoDB:

```env
MONGO_URI=mongodb://127.0.0.1:27017/collab-whiteboard
```

In-memory mode is handy for trying the app, but rooms, drawings and chat messages are lost when the server restarts.
Never commit real credentials.

## Scripts

| Command       | What it does                            |
| ------------- | --------------------------------------- |
| `npm run dev` | Start with Nodemon (reloads on changes) |
| `npm start`   | Start with Node                         |

## REST API

All endpoints are under `/api`. Request bodies are JSON (up to 2 MB). Errors return `{ "message": "..." }`.

| Method | Endpoint          | Purpose                                      |
| ------ | ----------------- | -------------------------------------------- |
| `GET`  | `/health`         | Return `{ "ok": true }`                      |
| `POST` | `/room/create`    | Create a room                                |
| `GET`  | `/room/:roomId`   | Return a room's users and chat history       |
| `POST` | `/canvas/save`    | Save the board items for a room              |
| `GET`  | `/canvas/:roomId` | Return the saved board items for a room      |

### Rooms

`POST /api/room/create` returns `201` with a new 8-character room code:

```json
{ "roomId": "a3f9c21e", "createdAt": "2026-12-03T10:40:00.000Z" }
```

`GET /api/room/:roomId` returns the connected users (socket IDs) and the room's chat messages, or `404` if the room does
not exist:

```json
{ "roomId": "a3f9c21e", "users": ["..."], "chatMessages": [], "createdAt": "2026-12-03T10:40:00.000Z" }
```

### Canvas

`POST /api/canvas/save` takes the room and its items. It returns `400` if `roomId` is missing or `elements` is not an
array:

```json
{ "roomId": "a3f9c21e", "elements": [ { "id": "...", "type": "rectangle", "x": 80, "y": 210, "width": 360, "height": 430 } ] }
```

`GET /api/canvas/:roomId` returns `{ "roomId": "...", "elements": [] }`, with an empty list for a board that has not been
saved yet.

## Realtime events

The event names are defined in `src/socket/events.js`. Events that update the room are sent to everyone else in the
room, unless noted.

### Client to server

| Event               | Payload                          | What the server does                                              |
| ------------------- | -------------------------------- | ----------------------------------------------------------------- |
| `JOIN_ROOM`         | `{ roomId, userId }`             | Joins the room, then sends the board and the chat history back    |
| `CURSOR_MOVE`       | `{ roomId, cursor }`             | Forwards the cursor position                                      |
| `SCENE_CHANGE`      | `{ roomId, elements }`           | Saves the whole scene and forwards it                             |
| `DRAW`              | `{ roomId, element }`            | Adds or replaces one item, saves and forwards it                  |
| `UPDATE_ELEMENT`    | `{ roomId, element }`            | Updates one item, saves and forwards it                           |
| `DELETE_ELEMENT`    | `{ roomId, elementId }`          | Removes one item, saves and forwards it                           |
| `UNDO` / `REDO`     | `{ roomId, elements }`           | Replaces the scene, saves and forwards it                         |
| `CLEAR_CANVAS`      | `{ roomId }`                     | Clears the board and tells everyone, including the sender         |
| `SEND_CHAT_MESSAGE` | `{ roomId, message }`            | Trims and stores the message (last 100), then sends it to everyone |
| `VOICE_JOIN`        | `{ roomId, userId }`             | Adds the user to the voice group                                  |
| `VOICE_SIGNAL`      | `{ roomId, targetSocketId, signal }` | Relays a WebRTC signal to one user                            |
| `VOICE_ACTIVITY`    | `{ roomId, isSpeaking }`         | Forwards the speaking state                                       |
| `VOICE_LEAVE`       | `{ roomId }`                     | Removes the user from the voice group                             |

### Server to client

| Event                                  | Meaning                                                      |
| -------------------------------------- | ------------------------------------------------------------ |
| `SYNC_DRAW`, `SYNC_UPDATE`, `SYNC_DELETE` | Board changes from another user (one item, or a full scene)  |
| `SYNC_SCENE`                           | A full scene from another user                               |
| `SYNC_CLEAR`                           | The board was cleared                                        |
| `SYNC_CURSOR`                          | Another user's cursor moved                                  |
| `SYNC_CHAT_HISTORY`, `SYNC_CHAT_MESSAGE` | Chat history on join, and new chat messages               |
| `USER_JOINED`, `USER_LEFT`             | Someone entered or left the room                             |
| `VOICE_PARTICIPANTS`                   | Who is already in the voice group when you join              |
| `VOICE_USER_JOINED`, `VOICE_USER_LEFT` | Someone joined or left voice                                 |
| `VOICE_SIGNAL`, `VOICE_ACTIVITY`       | Relayed WebRTC signals and speaking states                   |

When a socket disconnects, the server removes it from the room and from voice, and notifies the others.

## Data models

- **Room:** `roomId` (unique), `users` (socket IDs), `chatMessages` (`id`, `userId`, `text`, `createdAt`) and a creation time.
- **CanvasState:** `roomId` (unique), `elements` (the board items, stored as flexible objects) and an update time.

## Project structure

```text
src/
├── config/        # env.js (environment values) and db.js (MongoDB connection)
├── controllers/   # roomController, canvasController
├── middleware/    # 404 and error handlers
├── models/        # Room and CanvasState Mongoose schemas
├── routes/        # index.js (mounts under /api), roomRoutes, canvasRoutes
├── services/      # roomService, canvasService
├── socket/        # events.js, index.js and handlers/ (room, canvas, chat, voice)
├── utils/         # roomId.js (random codes) and memoryStore.js (in-memory fallback)
├── app.js         # Express app, CORS, JSON parsing and routes
└── server.js      # HTTP server, Socket.IO and startup
```

## How it works

- **Two layers of storage:** every room's board, users, chat and voice group are kept in memory while the server runs. When
  MongoDB is connected, boards and chat are also saved there and read back on join, so they survive restarts.
- **Joining:** `JOIN_ROOM` makes sure the room exists, adds the socket to it and sends the current board and chat history
  to the new user. Everyone else gets `USER_JOINED`.
- **Board changes:** the frontend sends the whole scene with `SCENE_CHANGE`. The server saves it and forwards it, so the
  most recent update wins.
- **Chat:** messages need non-empty text, a missing user name becomes `anonymous`, and only the last 100 messages are kept.
- **Voice:** the server never touches audio. It only passes signaling messages between two users and keeps a list of who is
  in the voice group.

## Production notes

- Host the server where long-lived WebSocket connections are supported.
- Set `CLIENT_ORIGIN` to the deployed frontend origin. Only that origin is allowed by CORS.
- Use a managed MongoDB connection string when you need persistence, and keep it in environment variables.
- Run `npm start` for a non-watch process.