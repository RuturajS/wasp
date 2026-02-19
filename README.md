# Wasp 🐝

> Lightweight local-first API testing tool. A simplified BurpSuite Repeater + Postman alternative built for speed and privacy.

**Author:** Ruturaj Sharbidre

## Features

- **Local-first**: Runs entirely on your machine. No cloud sync, no data leaks.
- **Draggable Windows**: Manage multiple requests side-by-side with a unique window-based UI.
- **Visual Diff**: Select any two requests to compare headers, body, and performance instantly.
- **Curl Import**: Paste any curl command to auto-generate a request window.
- **Performance Insights**: Timeline view of all your request latencies.
- **Batch Execution**: Run all or selected requests simultaneously.
- **Syntax Highlighting**: Beautiful JSON/XML/HTML response viewer with search.
- **Workspace**: Save and load your workspace state locally.

## Tech Stack

- **Frontend**: React, Vite, TailwindCSS, Zustand, Monaco Editor
- **Backend**: Express.js (Local proxy for CORS bypass)
- **State**: Zustand + Immer (Persisted to localStorage)

## Getting Started

### Prerequisites

- Node.js (v16+)
- npm

### Installation

```bash
# Install dependencies for both server and client
npm run install:all

# Start the application
npm run dev
```

The app will open at `http://localhost:3000`.

## Keyboard Shortcuts

- `Ctrl + Enter`: Run current request
- `Ctrl + D`: Duplicate current window
- `Ctrl + Shift + C`: Enter compare mode

## License

MIT
