import { useState, useEffect, useCallback } from 'react';
import { getBookmarkTree, isBookmarkAutoRefreshSuppressed } from '../lib/bookmarks';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }
    try {
      const tree = await getBookmarkTree();
      // Recursively flatten to find all nodes containing children (exclude root node 0 and potentially decorative top-level nodes like "Bookmarks Bar", "Other Bookmarks", but keep as needed)
      // Standard Chrome:
      // "0" Root node
      // "1" Bookmarks Bar
      // "2" Other Bookmarks
      // We want to pick out all nodes with children inside "1" and "2" as independent cards
      const allFolders = [];
      const extractAllFolders = (nodes) => {
        for (const node of nodes) {
           // If it has children, it can be a potential card
           if (node.children) {
             // Exclude root node (id='0'), typically treat "Bookmarks Bar" and "Other Bookmarks" as cards (if they have direct bookmarks)
             // Or treat all internal nodes as cards anyway
             if (node.id !== "0") {
                allFolders.push(node);
             }
             extractAllFolders(node.children);
           }
        }
      }
      extractAllFolders(tree);

      // For Mock data which may not have complete 0, 1, 2 hierarchy
      // We unify: display all nodes with children
      setBookmarks(allFolders);
    } catch (e) {
      console.error(e);
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchBookmarks();

    // Listen for chrome bookmark changes and auto refresh
    if (typeof chrome !== 'undefined' && chrome.bookmarks) {
      const handleChanged = () => {
        if (isBookmarkAutoRefreshSuppressed()) return;
        fetchBookmarks({ silent: true });
      };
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
