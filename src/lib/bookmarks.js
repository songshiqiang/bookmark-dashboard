// 给本地开发用的 Mock 数据
const mockBookmarks = [
  {
    id: "1",
    title: "书签栏",
    children: [
      {
        id: "10",
        title: "新工具",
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
        title: "发邮件工具",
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
             title: "哥飞",
             children: [] // 空文件夹
          },
          {
             id: "402",
             title: "trends",
             children: [
                { id: "4021", title: "Google Trends", url: "https://trends.google.com" }
             ]
          },
          { id: "403", title: "AI搜索", url: "https://perplexity.ai" }
        ]
      }
    ]
  }
];

// 是否处于 Chrome 扩展环境中
const isChromeExtension = typeof chrome !== 'undefined' && chrome.bookmarks;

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
      chrome.bookmarks.create(bookmark, (result) => resolve(result));
    } else {
      console.log('Mock: created', bookmark);
      resolve({ id: String(Date.now()), ...bookmark });
    }
  });
};
