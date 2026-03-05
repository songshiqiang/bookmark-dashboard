

// Whether running in Chrome extension environment
const isChromeExtension = typeof chrome !== 'undefined' && chrome.bookmarks;
const LOCAL_CHANGE_SUPPRESS_MS = 1800;
let localChangeSuppressedUntil = 0;

export const suppressBookmarkAutoRefresh = (durationMs = LOCAL_CHANGE_SUPPRESS_MS) => {
  const safeDuration = Number.isFinite(durationMs) ? durationMs : LOCAL_CHANGE_SUPPRESS_MS;
  const nextUntil = Date.now() + Math.max(0, safeDuration);
  localChangeSuppressedUntil = Math.max(localChangeSuppressedUntil, nextUntil);
};

export const isBookmarkAutoRefreshSuppressed = () =>
  Date.now() < localChangeSuppressedUntil;

export const getBookmarkTree = () => {
  return new Promise((resolve) => {
    if (isChromeExtension) {
      chrome.bookmarks.getTree((tree) => resolve(tree));
    } else {
      resolve([]);
    }
  });
};

export const moveBookmark = (id, targetData) => {
  return new Promise((resolve) => {
    if (isChromeExtension) {
      suppressBookmarkAutoRefresh();
      chrome.bookmarks.move(id, targetData, (result) => resolve(result));
    } else {
      console.log('Mock: moved', id, targetData);
      resolve({ id, ...targetData });
    }
  });
};

export const updateBookmark = (id, changes) => {
  return new Promise((resolve) => {
    if (isChromeExtension) {
      suppressBookmarkAutoRefresh();
      chrome.bookmarks.update(id, changes, (result) => resolve(result));
    } else {
      console.log('Mock: updated', id, changes);
      resolve({ id, ...changes });
    }
  });
};

export const removeBookmark = (id) => {
  return new Promise((resolve) => {
    if (isChromeExtension) {
      suppressBookmarkAutoRefresh();
      chrome.bookmarks.removeTree(id, () => resolve(true)); // removeTree works for both folders and bookmarks
    } else {
      console.log('Mock: removed', id);
      resolve(true);
    }
  });
};

export const createBookmark = (bookmark) => {
  return new Promise((resolve) => {
    if (isChromeExtension) {
      suppressBookmarkAutoRefresh();
      chrome.bookmarks.create(bookmark, (result) => resolve(result));
    } else {
      console.log('Mock: created', bookmark);
      resolve({ id: String(Date.now()), ...bookmark });
    }
  });
};
