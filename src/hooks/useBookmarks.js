import { useState, useEffect, useCallback } from 'react';
import { getBookmarkTree } from '../lib/bookmarks';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = useCallback(async () => {
    setLoading(true);
    try {
      const tree = await getBookmarkTree();
      // 递归展平找出所有包含 children 的节点（排除根节点 0 和第一层可能仅作包裹作用的节点，例如书签栏、其他书签，但视情况保留）
      // 标准 Chrome 下：
      // "0" 根节点
      // "1" 书签栏
      // "2" 其他书签
      // 我们希望将 "1" 和 "2" 内部凡是带有 children 的节点全部挑出来作为独立卡片
      const allFolders = [];
      const extractAllFolders = (nodes) => {
        for (const node of nodes) {
           // 如果有 children 就可以作为一个潜在的卡片
           if (node.children) {
             // 我们排除根节点(id='0')，通常也把'书签栏'和'其他书签'本身当做卡片（如果它们里面有直接的书签）
             // 或者把所有内部节点无论怎样都当做卡片
             if (node.id !== "0") {
                allFolders.push(node);
             }
             extractAllFolders(node.children);
           }
        }
      }
      extractAllFolders(tree);

      // 对于 Mock 数据可能没有完整的 0, 1, 2 层级
      // 我们统一：所有带 children 的 node 都展示出来
      setBookmarks(allFolders);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookmarks();

    // 监听 chrome 书签相关的变更并自动刷新
    if (typeof chrome !== 'undefined' && chrome.bookmarks) {
      const handleChanged = () => fetchBookmarks();
      chrome.bookmarks.onCreated.addListener(handleChanged);
      chrome.bookmarks.onRemoved.addListener(handleChanged);
      chrome.bookmarks.onChanged.addListener(handleChanged);
      chrome.bookmarks.onMoved.addListener(handleChanged);
      chrome.bookmarks.onChildrenReordered.addListener(handleChanged);

      return () => {
        chrome.bookmarks.onCreated.removeListener(handleChanged);
        chrome.bookmarks.onRemoved.removeListener(handleChanged);
        chrome.bookmarks.onChanged.removeListener(handleChanged);
        chrome.bookmarks.onMoved.removeListener(handleChanged);
        chrome.bookmarks.onChildrenReordered.removeListener(handleChanged);
      }
    }
  }, [fetchBookmarks]);

  return { bookmarks, setBookmarks, loading, refresh: fetchBookmarks };
}
