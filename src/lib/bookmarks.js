// Mock data for local development
const mockBookmarks = [
  {
    id: "1",
    title: "Bookmarks Bar",
    children: [
      {
        id: "10",
        title: "New Tools",
        children: [
          { id: "101", title: "favicon.io", url: "https://favicon.io" },
          { id: "102", title: "favicon-extractor", url: "https://favicon-extractor.com" }
        ]
      },
      {
        id: "20",
        title: "SEO Guest Posting",
        children: [
          { id: "201", title: "Substack.com", url: "https://substack.com" },
          { id: "202", title: "Patreon", url: "https://patreon.com" }
        ]
      },
      {
        id: "30",
        title: "Email Tools",
        children: [
          { id: "301", title: "Resend.com", url: "https://resend.com" },
          { id: "302", title: "NameCrane Hosting", url: "https://namecrane.com" }
        ]
      },
      {
        id: "40",
        title: "all",
        children: [
          {
            id: "401",
            title: "GeFei",
            children: [] // Empty folder
          },
          {
            id: "402",
            title: "trends",
            children: [
              { id: "4021", title: "Google Trends", url: "https://trends.google.com" }
            ]
          },
          { id: "403", title: "AI Search", url: "https://perplexity.ai" }
        ]
      }
    ]
  }
];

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
      resolve(mockBookmarks);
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
      chrome.bookmarks.removeTree(id, () => resolve(true)); // removeTree 可以删除无论是目录还是书签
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
