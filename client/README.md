# CollabBoard frontend

> Part of the CollabBoard project. See the [main README](../README.md) for the full preview and project overview.

<p align="center">
  <img src="public/screenshots/00-cover-2400x1350.png" alt="CollabBoard preview" width="100%" />
</p>

The web app for CollabBoard: a responsive single-page application for drawing together on a shared whiteboard. It is
built with React 19, Vite 8 and Tailwind CSS 3, with Zustand for state, the Canvas API for drawing, Socket.IO for
realtime sync and WebRTC for voice chat.

## Highlights

- **Instant rooms:** create a board in one click or join with a room code, no account needed
- **Rich drawing tools:** pencil, line, rectangle, ellipse, triangle, diamond and arrow, plus text, select, move and eraser
- **Fine control:** color palette with a custom picker, stroke widths from 1 to 12 px, text sizes from 10 to 72 px and a choice of fonts
- **Undo and redo:** history kept locally and synchronized with everyone in the room
- **Live collaboration:** labeled cursors for every collaborator and a live count of people in the room
- **Room chat:** an overlay chat panel that never takes you off the board
- **Voice chat:** join, mute and leave from a floating control bar, with a "speaking" indicator
- **Save and load:** save the board to the server and get it back when the room is reopened
- **Responsive:** works on desktops, tablets and phones, with a toolbar that wraps on small screens
- **Clean look:** a dark, violet and cyan interface using the Space Grotesk and Inter fonts

## Requirements

Node.js 20.19+ (required by Vite 8) and the CollabBoard backend running (default `http://localhost:5000`).

## Getting started

Run these from the `client/` folder:

```bash
npm install
cp .env.example .env      # then adjust the URLs if needed
npm run dev               # http://localhost:5173
```

On Windows PowerShell, use `copy .env.example .env`. To run the frontend and the backend together, use `npm run dev`
from the repository root instead.

## Environment variables

| Variable          | Default                     | Purpose                              |
| ----------------- | --------------------------- | ------------------------------------ |
| `VITE_API_URL`    | `http://localhost:5000/api` | Base URL of the REST API             |
| `VITE_SOCKET_URL` | `http://localhost:5000`     | Socket.IO server URL                 |

Vite exposes only variables that start with `VITE_` to the browser, so never put secrets in this file. For a deployment,
set both values to your public backend URLs **before** running `npm run build`.

## Commands

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server                 |
| `npm run build`   | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally   |
| `npm run lint`    | Lint with ESLint                     |

## Project structure

```text
src/
├── canvas/       # WhiteboardCanvas: rendering and pointer interactions
├── components/   # Toolbar, ChatPanel, VoiceControls, CursorLayer, Logo
├── hooks/        # useRoomSocket (room and board events), useVoiceChat (WebRTC voice)
├── pages/        # HomePage, CanvasPage
├── socket/       # Socket.IO client setup
├── store/        # useBoardStore: Zustand state, tools and undo/redo history
├── utils/        # elementFactory (create and update items), geometry (draw, hit test, move)
├── App.jsx       # Routes
├── index.css     # Tailwind layers, fonts and shared styles
└── main.jsx      # Entry point
```

## Screens

| Screen | Route           | What it does                                                          |
| ------ | --------------- | --------------------------------------------------------------------- |
| Home   | `/`             | Create a new room or join one with a code                             |
| Board  | `/room/:roomId` | Whiteboard, toolbar, cursors, chat and voice for one room             |

Any other address redirects to the home page.

## How it works

- **Rooms:** "Start a new board" calls `POST /api/room/create` and opens `/room/<code>`. Joining with a code goes straight
  to that room. The board page then loads the room and its saved drawing, and connects to Socket.IO.
- **State:** `useBoardStore` holds the board items, the selected tool, color, stroke width, font, chat messages, cursors and
  the undo and redo history. There is no other state library.
- **Drawing:** items are plain objects (type, position, size, color, stroke width, and points or text). The canvas redraws
  them with the Canvas API, scaled for high-density screens.
- **Sync:** after every change the page sends the full scene to the server, throttled to about 120 ms. Incoming scenes from
  others replace the local one without adding to the undo history. Cursor positions are throttled to about 60 ms.
- **Chat:** messages are sent over Socket.IO and the panel shows the room's last 100 messages.
- **Voice:** `useVoiceChat` asks for the microphone, connects to other participants with WebRTC and uses the socket only
  for signaling. It shows a "speaking" indicator for you and for others, and cleans up when you leave.
- **Styling:** colors and fonts are defined once in `tailwind.config.js` (`ink`, `brand` and font families), and a few
  shared classes live in `src/index.css`.
- **Deployment:** `vercel.json` rewrites every path to `index.html`, so links such as `/room/<code>` work after deploying
  to Vercel. Vercel Analytics is included.