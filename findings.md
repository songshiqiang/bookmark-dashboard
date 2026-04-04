# Findings & Decisions

## Requirements
<!-- From user request -->
- Add configuration option to hide webpage favicons/icons in bookmark panel
- If configuration not feasible, remove icon implementation entirely
- Use feature branch workflow (create branch, implement, test, commit)
- Build and prompt user to install/test
- Submit feature branch for upstream PR after successful testing

## Research Findings
<!-- Key discoveries during exploration -->
- **Project**: Chrome extension with React 19, Vite 7, lucide-react icons
- **Favicon Implementation** (BookmarkItem.jsx):
  - Uses Google S2 API: `https://www.google.com/s2/favicons?domain=${hostname}&sz=32`
  - Icon rendering block: lines 26-34 (folder icon / favicon img / placeholder)
  - CSS: `.bookmark-favicon` - 16x16px, border-radius:2px
- **Settings/Config Mechanism**:
  - **NO existing user settings system**
  - Board.jsx uses localStorage for layout persistence:
    - `CARD_ORDER_STORAGE_KEY = 'dashboard-card-order'`
    - `CARD_COLUMN_STORAGE_KEY = 'dashboard-card-column-map'`
  - No chrome.storage usage currently
  - MV3 extension with background.js service worker
- **Component Chain**:
  - App.jsx → Board.jsx → SortableCard → Card.jsx → SortableItem → BookmarkItem.jsx
  - BookmarkItem also used directly in Board.jsx DragOverlay (line 847)
- **Implementation Decision**: Use localStorage (consistent with existing pattern)

## Technical Decisions
| Decision | Rationale |
|----------|-----------|
| Feature branch: feature/hide-icon-config | Standard naming convention for feature work |
|          |           |

## Issues Encountered
| Issue | Resolution |
|-------|------------|
|       |            |

## Resources
<!-- URLs, file paths, API references -->
- Project root: /mnt/e/test/bookmark-dashboard
- Key files: src/components/, public/manifest.json
- Build command: npm run build
- Test commands: npm run lint, node scripts/test-board-layout.mjs
- Chrome favicon API: https://www.google.com/s2/favicons?domain= or chrome://favicon/

## Visual/Browser Findings
<!-- CRITICAL: Update after every 2 view/browser operations -->
- Screen.png shows card-based dashboard layout with bookmark items

---
*Update this file after every 2 view/browser/search operations*