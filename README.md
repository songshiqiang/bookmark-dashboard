# Bookmark Dashboard

A Chrome extension built with React and Vite that turns your bookmarks into a card-based dashboard.

Instead of managing bookmarks only inside Chrome's default tree view, Bookmark Dashboard gives you a visual board where each folder becomes a card, links stay editable, and the overall layout is easier to scan and reorganize.


![screen.png](./screen.png)


Chrome Extension URL：
https://chromewebstore.google.com/detail/bookmark-dashboard/omanlafpkcadgfiogdmmphhgkociagfm?hl=en-US&utm_source=ext_sidebar

## Highlights

- Reads your bookmarks directly from the Chrome Bookmarks API
- Displays bookmark folders as draggable dashboard cards
- Supports card search by folder title, bookmark title, and URL
- Lets you drag bookmark items between cards and reorder them inside a card
- Keeps card layout order local to the dashboard without mutating the underlying Chrome folder tree
- Supports editing folder titles, creating folders, adding URLs, and deleting cards
- Supports editing, moving, and deleting individual bookmarks
- Auto-refreshes when Chrome bookmark data changes

## How It Works

Bookmark Dashboard uses two layers of state:

- Chrome bookmark data is the source of truth for folders and bookmark items
- Dashboard layout metadata is stored locally for card position and card ordering

That means:

- Dragging bookmark items updates real Chrome bookmarks
- Dragging cards only changes the dashboard layout
- Refreshing the board keeps your card layout while still showing the latest bookmark content

## Tech Stack

- React 19
- Vite 7
- `@dnd-kit` for drag and drop
- Chrome Extensions Manifest V3
- `lucide-react` for icons

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- Google Chrome or another Chromium-based browser that supports Manifest V3 extensions

### Install Dependencies

```bash
npm install
```

### Start Local Development

```bash
npm run dev
```

This starts the Vite dev server for UI development.

## Load the Extension in Chrome

1. Build the extension:

```bash
npm run build
```

2. Open `chrome://extensions`
3. Enable `Developer mode`
4. Click `Load unpacked`
5. Select the project's `dist` directory
6. Click the extension icon to open the dashboard in a new tab

The extension entry point is defined in [public/manifest.json](public/manifest.json), and clicking the toolbar icon opens `index.html` via the background service worker.

## Available Scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
npm run zip
node scripts/test-board-layout.mjs
```

### Script Notes

- `npm run dev`: start the Vite dev server
- `npm run build`: create a production build in `dist/`
- `npm run lint`: run ESLint
- `npm run preview`: preview the production build locally
- `npm run zip`: package `dist/` into `dist.zip`
- `node scripts/test-board-layout.mjs`: run the lightweight board layout regression check

## Project Structure

```text
bookmark-dashboard/
├── public/
│   ├── background.js
│   ├── manifest.json
│   └── icons/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── scripts/
├── index.html
└── vite.config.js
```

## Main Behaviors

### Card Layout

- Each bookmark folder is rendered as a card
- Card order and column placement are stored locally
- Reordering cards changes the dashboard view only

### Bookmark Management

- Add new links to a card
- Rename folders
- Create new folders
- Edit bookmark title, URL, and folder assignment
- Delete folders or individual bookmarks
- Move bookmark items across cards with drag and drop

## Verification

The following checks are currently used before shipping changes:

```bash
node scripts/test-board-layout.mjs
npm run lint
npm run build
```

## Notes

- This project currently targets Chrome bookmark data through the `bookmarks` permission
- Card layout persistence is dashboard-specific and intentionally separate from Chrome's folder tree ordering
- The extension opens the dashboard in a regular tab instead of a popup to give the board more space


# Author

Blog: https://songxiaoman.com  
X:    https://x.com/isongqiang

## License

MIT
