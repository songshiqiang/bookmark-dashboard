# Task Plan: Batch Move Bookmarks Feature

## Goal
Add batch move functionality: users can select multiple bookmarks and move them to another folder in one operation.

## Current Phase
Phase 2 - Design

## Architecture Summary

### Existing Move Implementation
```
moveBookmark(id, {parentId, index})  // Single bookmark move
  └── chrome.bookmarks.move()        // Chrome API (no batch API)
  └── suppressBookmarkAutoRefresh()  // Prevent mid-change refresh
```

### Current Drag Flow
```
onDragStart → setActiveId/type/data
onDragMove  → UI preview (cards only)
onDragOver  → Cross-container preview
onDragEnd   → moveBookmark() → refresh
```

### Key Finding
- **No batch API** in Chrome Bookmarks
- Must move sequentially to avoid index calculation errors
- Each move triggers `onChanged` event

## Phases

### Phase 1: Requirements & Discovery ✅
- [x] Analyze moveBookmark implementation
- [x] Understand drag & drop flow
- [x] Confirm no existing multi-select
- **Status:** complete

### Phase 2: Design
- [x] Create feature branch `feature/batch-move`
- [ ] UI Interaction Design:
  - **Selection Mode Toggle**: Button in header (checkbox icon)
  - **Select Items**: Click to toggle selection (checkbox appears)
  - **Selection Bar**: Bottom bar showing "X selected | Move to... | Cancel"
  - **Folder Picker**: Dropdown/modal to select target folder
- [ ] State Model:
  ```js
  selectionMode: boolean          // In selection mode or normal
  selectedIds: Set<string>        // Selected bookmark IDs
  ```
- [ ] API Pattern:
  ```js
  // Sequential moves with progress
  for (const id of selectedIds) {
    await moveBookmark(id, {parentId: targetFolderId});
  }
  ```
- **Status:** in_progress

### Phase 3: Implementation
- [ ] **3a**: Add selection state in App.jsx
  - `selectionMode` boolean state
  - `selectedIds` Set state
  - Toggle/clear/select handlers
- [ ] **3b**: Add selection mode toggle button (header)
- [ ] **3c**: Modify BookmarkItem for selection mode
  - Show checkbox when selectionMode=true
  - Highlight when selected
  - Click toggles selection (not open URL)
- [ ] **3d**: Create SelectionBar component
  - Shows at bottom when items selected
  - "X selected" counter
  - "Move to..." button
  - "Clear" button
- [ ] **3e**: Create/use FolderPicker for target selection
- [ ] **3f**: Implement batchMove handler
  - Sequential moves
  - Progress indicator (optional)
  - Refresh after completion
- [ ] **3g**: Pass props through component chain
- **Status:** pending

### Phase 4: Testing
- [ ] Test selection toggle
- [ ] Test batch move 5 items
- [ ] Test batch move 20 items
- [ ] Test cross-folder moves
- [ ] Verify no duplicate moves
- **Status:** pending

### Phase 5: Commit
- [ ] Lint + Build
- [ ] Commit to feature branch
- **Status:** pending

## UI Mockup

```
Normal Mode:
┌─────────────────────────────────────┐
│ [🔍 Search...] [👁️] [☐ Select]     │  ← Add Select button
├─────────────────────────────────────┤
│ 📁 Folder A        📁 Folder B      │
│   🔗 Bookmark 1      🔗 Bookmark 4  │
│   🔗 Bookmark 2      🔗 Bookmark 5  │
│   🔗 Bookmark 3                     │
└─────────────────────────────────────┘

Selection Mode:
┌─────────────────────────────────────┐
│ [🔍 Search...] [👁️] [☑️ Cancel]    │  ← Toggle becomes Cancel
├─────────────────────────────────────┤
│ 📁 Folder A        📁 Folder B      │
│   ☑️ Bookmark 1      ☐ Bookmark 4   │  ← Checkboxes visible
│   ☐ Bookmark 2      ☑️ Bookmark 5   │
│   ☑️ Bookmark 3                     │
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│ 2 selected  [Move to...] [Clear]   │  ← Selection bar
└─────────────────────────────────────┘
```

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| Feature branch from main | Clean base, independent from hide-icon feature |
| Sequential moves | Chrome API may have race conditions with parallel calls |
| Checkbox selection | Clearer than Ctrl+click for touch/accessible UX |
| Selection mode toggle | Explicit mode prevents accidental selections |
| No move-all | User can select all manually; explicit is safer |
| Refresh after batch | Simpler than tracking all index shifts |

## Backend Impact Assessment

| Concern | Risk | Mitigation |
|---------|------|------------|
| API rate limiting | Low | Chrome local API, no remote calls |
| Index recalculation | Medium | Sequential moves, refresh after all |
| Event spam | Low | suppressBookmarkAutoRefresh already in place |
| UI lag | Medium | Show progress for large batches (10+) |

## Component Changes

| File | Changes |
|------|---------|
| `App.jsx` | +selectionMode, +selectedIds, +handlers |
| `Board.jsx` | Pass selection props, handle batch move |
| `BookmarkItem.jsx` | +checkbox, +selected highlight, conditional click |
| `SelectionBar.jsx` | New component |
| `SortableItem.jsx` | Pass selection props |
| `Card.jsx` | Pass selection props |
| `SortableCard.jsx` | Pass selection props |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
|       | 1       |            |

## Notes
- Consider max batch warning (50+ items)
- Consider "Select All in Folder" option
- Toast notification on completion could be nice