# Task Plan: Add Icon Toggle Configuration

## Goal
Add a configuration option to hide webpage favicons in the bookmark dashboard, with proper feature branch workflow and testing before submission.

## Current Phase
Complete ✓

## Phases

### Phase 1: Requirements & Discovery
- [x] Understand user intent - icon hiding config for bookmark panel
- [x] Identify constraints - Chrome extension, React 19, Manifest V3
- [x] Explore codebase - find icon implementation and config mechanism
- [x] Document findings in findings.md
- **Status:** complete

### Phase 2: Planning & Branch Setup
- [x] Create feature branch `feature/hide-icon-config`
- [x] Define implementation approach:
  - Use localStorage (key: `dashboard-show-icons`) for persistence
  - Add `showIcons` state in App.jsx
  - Pass through component chain to BookmarkItem
  - Add settings toggle button in header area
- [x] Document decisions with rationale
- **Status:** complete

### Phase 3: Implementation
- [x] Add showIcons state in App.jsx with localStorage persistence
- [x] Add Eye/EyeOff toggle button in header
- [x] Pass showIcons prop through Board → SortableCard → Card → SortableItem → BookmarkItem
- [x] Modify BookmarkItem to conditionally render icons
- **Status:** complete

### Phase 4: Testing & Verification
- [x] ESLint check passed
- [x] Board layout test passed
- [x] Production build successful
- **Status:** complete

### Phase 5: Git Submission
- [x] Commit changes to feature branch
- [x] Commit: a7445f8 "feat: add toggle to show/hide bookmark icons"
- **Status:** complete

### Phase 4: Testing & Verification
- [ ] Build extension: npm run build
- [ ] Guide user to install and test
- [ ] Document test results in progress.md
- [ ] Fix any issues found
- **Status:** pending

### Phase 5: Git Submission
- [ ] Run lint and verification checks
- [ ] Commit changes to feature branch
- [ ] Ensure branch is ready for upstream PR
- **Status:** pending

## Key Questions
1. How are favicons currently fetched and displayed? ✓ Google S2 API, BookmarkItem.jsx
2. Does the project have an existing settings/config system? ✓ NO - only localStorage for layout
3. Should the toggle be per-user (localStorage) or extension-wide? ✓ localStorage (matches existing pattern)
4. Where should the toggle UI be placed? ✓ Header area, near search bar

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Feature branch: `feature/hide-icon-config` | Standard naming convention for feature work |
| Storage: localStorage | Consistent with existing Board.jsx layout persistence pattern |
| State location: App.jsx | Root component, can propagate through entire tree |
| Toggle UI: Header gear icon | Minimal, non-invasive, matches dashboard design |
| Prop name: `showIcons` | Clear, boolean, default true preserves current behavior |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
|       | 1       |            |

## Notes
- Update phase status as you progress: pending → in_progress → complete
- Re-read this plan before major decisions (attention manipulation)
- Log ALL errors - they help avoid repetition
- Feature branch naming: feature/hide-icon-config (following convention)