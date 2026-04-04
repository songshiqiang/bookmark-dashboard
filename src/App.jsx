import React, { useState, useEffect, useRef, useCallback } from 'react';
import Board from './components/Board';
import EditDialog from './components/EditDialog';
import CreateFolderDialog from './components/CreateFolderDialog';
import SelectionBar from './components/SelectionBar';
import BatchMoveDialog from './components/BatchMoveDialog';
import { useBookmarks } from './hooks/useBookmarks';
import { createBookmark, moveBookmark } from './lib/bookmarks';
import { Eye, EyeOff, CheckSquare, Square } from 'lucide-react';

const SHOW_ICONS_STORAGE_KEY = 'dashboard-show-icons';

const readShowIconsSetting = () => {
  try {
    const raw = localStorage.getItem(SHOW_ICONS_STORAGE_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch (error) {
    console.warn('Failed to read show icons setting:', error);
    return true;
  }
};

const removeBookmarkFromChildren = (children, targetId) => {
  const normalizedTargetId = String(targetId);

  return (children || [])
    .filter((child) => String(child.id) !== normalizedTargetId)
    .map((child) => {
      if (!child.children) return child;
      return {
        ...child,
        children: removeBookmarkFromChildren(child.children, normalizedTargetId),
      };
    });
};

const removeBookmarkFromFolders = (folders, targetId) => {
  const normalizedTargetId = String(targetId);

  return (folders || [])
    .filter((folder) => String(folder.id) !== normalizedTargetId)
    .map((folder) => ({
      ...folder,
      children: removeBookmarkFromChildren(folder.children || [], normalizedTargetId),
    }));
};

const findBookmarkInChildren = (children, targetId) => {
  const normalizedTargetId = String(targetId);
  for (const child of children || []) {
    if (String(child.id) === normalizedTargetId) {
      return child;
    }
    if (child.children) {
      const nestedFound = findBookmarkInChildren(child.children, normalizedTargetId);
      if (nestedFound) return nestedFound;
    }
  }
  return null;
};

const findBookmarkInFolders = (folders, targetId) => {
  const normalizedTargetId = String(targetId);
  for (const folder of folders || []) {
    if (String(folder.id) === normalizedTargetId) {
      return folder;
    }
    const nestedFound = findBookmarkInChildren(folder.children || [], normalizedTargetId);
    if (nestedFound) return nestedFound;
  }
  return null;
};

const updateBookmarkInChildren = (children, targetId, updater) => {
  const normalizedTargetId = String(targetId);

  return (children || []).map((child) => {
    if (String(child.id) === normalizedTargetId) {
      return updater(child);
    }
    if (!child.children) return child;
    return {
      ...child,
      children: updateBookmarkInChildren(child.children, normalizedTargetId, updater),
    };
  });
};

const updateBookmarkInFolders = (folders, targetId, updater) => {
  const normalizedTargetId = String(targetId);

  return (folders || []).map((folder) => {
    if (String(folder.id) === normalizedTargetId) {
      return updater(folder);
    }
    return {
      ...folder,
      children: updateBookmarkInChildren(folder.children || [], normalizedTargetId, updater),
    };
  });
};

const appendBookmarkToFolder = (folders, parentId, bookmark) => {
  const normalizedParentId = String(parentId);

  return (folders || []).map((folder) => {
    if (String(folder.id) !== normalizedParentId) return folder;
    return {
      ...folder,
      children: [...(folder.children || []), bookmark],
    };
  });
};

const insertBookmarkToChildren = (children, parentId, bookmark, index = null) => {
  const normalizedParentId = String(parentId);

  return (children || []).map((child) => {
    if (String(child.id) === normalizedParentId) {
      const nextChildren = [...(child.children || [])];
      const insertionIndex = Number.isInteger(index)
        ? Math.max(0, Math.min(nextChildren.length, index))
        : nextChildren.length;

      nextChildren.splice(insertionIndex, 0, bookmark);
      return {
        ...child,
        children: nextChildren,
      };
    }

    if (!child.children) return child;

    return {
      ...child,
      children: insertBookmarkToChildren(child.children, normalizedParentId, bookmark, index),
    };
  });
};

const insertBookmarkToFolders = (folders, parentId, bookmark, index = null) => {
  const normalizedParentId = String(parentId);

  return (folders || []).map((folder) => {
    if (String(folder.id) === normalizedParentId) {
      const nextChildren = [...(folder.children || [])];
      const insertionIndex = Number.isInteger(index)
        ? Math.max(0, Math.min(nextChildren.length, index))
        : nextChildren.length;

      nextChildren.splice(insertionIndex, 0, bookmark);
      return {
        ...folder,
        children: nextChildren,
      };
    }

    return {
      ...folder,
      children: insertBookmarkToChildren(folder.children || [], normalizedParentId, bookmark, index),
    };
  });
};

const getDefaultCreateFolderParentId = (folders) => {
  const allFolders = folders || [];
  const rootLevelFolders = allFolders.filter(
    (folder) => String(folder.parentId || '') === '0'
  );

  const bookmarksBarById = rootLevelFolders.find(
    (folder) => String(folder.id) === '1'
  );
  if (bookmarksBarById) return String(bookmarksBarById.id);

  const bookmarksBarByTitle = rootLevelFolders.find((folder) => {
    const title = String(folder.title || '').trim().toLowerCase();
    return title === 'bookmarks bar' || title === 'bookmarks bar';
  });
  if (bookmarksBarByTitle) return String(bookmarksBarByTitle.id);

  if (rootLevelFolders.length > 0) {
    return String(rootLevelFolders[0].id);
  }

  return '1';
};

function App() {
  const { bookmarks, setBookmarks, loading, refresh } = useBookmarks();
  const [editingCard, setEditingCard] = useState(null);
  const [createFolderTarget, setCreateFolderTarget] = useState(null);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newCardPlacementHint, setNewCardPlacementHint] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showIcons, setShowIcons] = useState(() => readShowIconsSetting());
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [batchMoveTarget, setBatchMoveTarget] = useState(null);
  const [batchMoving, setBatchMoving] = useState(false);
  const columns = 4;
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (editingCard) {
      const updatedCard = bookmarks.find(b => b.id === editingCard.id);
      if (updatedCard) {
        setEditingCard(updatedCard);
      }
    }
  }, [bookmarks, editingCard]);

  useEffect(() => {
    try {
      localStorage.setItem(SHOW_ICONS_STORAGE_KEY, String(showIcons));
    } catch (error) {
      console.warn('Failed to persist show icons setting:', error);
    }
  }, [showIcons]);

  const toggleShowIcons = () => {
    setShowIcons((prev) => !prev);
  };

  const toggleSelectionMode = useCallback(() => {
    setSelectionMode((prev) => !prev);
    setSelectedIds(new Set());
  }, []);

  const toggleBookmarkSelection = useCallback((id) => {
    const normalizedId = String(id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(normalizedId)) {
        next.delete(normalizedId);
      } else {
        next.add(normalizedId);
      }
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const selectedCount = selectedIds.size;

  const handleBatchMove = useCallback(async (targetFolderId) => {
    if (selectedIds.size === 0) return;

    const ids = Array.from(selectedIds);
    setBatchMoving(true);

    try {
      for (const id of ids) {
        await moveBookmark(id, { parentId: String(targetFolderId) });
      }
      clearSelection();
      setSelectionMode(false);
      refresh();
    } catch (error) {
      console.error('Batch move failed:', error);
      window.alert('Failed to move some bookmarks. Please try again.');
    } finally {
      setBatchMoving(false);
      setBatchMoveTarget(null);
    }
  }, [selectedIds, clearSelection, refresh]);

  const filteredBookmarks = React.useMemo(() => {
    if (!searchQuery.trim()) return bookmarks;
    const lowerQuery = searchQuery.toLowerCase();
    
    return bookmarks.map(folder => {
      const filteredChildren = (folder.children || []).filter(item => 
        (item.title && item.title.toLowerCase().includes(lowerQuery)) || 
        (item.url && item.url.toLowerCase().includes(lowerQuery))
      );
      
      const folderMatches = folder.title && folder.title.toLowerCase().includes(lowerQuery);

      if (folderMatches || filteredChildren.length > 0) {
        return {
          ...folder,
          children: (folderMatches && filteredChildren.length === 0) ? folder.children : filteredChildren
        };
      }
      return null;
    }).filter(Boolean);
  }, [bookmarks, searchQuery]);

  const handleOpenCreateFolderDialog = (card) => {
    setCreateFolderTarget(card || null);
  };

  const handleCreateFolder = async (titleInput) => {
    const card = createFolderTarget;
    if (!card) return;

    const defaultTitle = 'New Folder';
    const title = (titleInput || '').trim() || defaultTitle;
    const createPayload = { title };
    const parentId = getDefaultCreateFolderParentId(bookmarks);
    const rawIndex = Number.parseInt(card?.index, 10);
    const canInsertAfterAnchor =
      String(card?.parentId || '') === String(parentId);
    const index = canInsertAfterAnchor && Number.isInteger(rawIndex) ? rawIndex + 1 : null;

    if (parentId) {
      createPayload.parentId = parentId;
    }
    if (index !== null) {
      createPayload.index = index;
    }

    setCreatingFolder(true);
    try {
      const created = await createBookmark(createPayload);
      const normalizedCreated = {
        ...created,
        parentId: String(created?.parentId || parentId || ''),
        children: created?.children || [],
      };
      const anchorCardId = card?.id ? String(card.id) : '';
      if (anchorCardId) {
        setNewCardPlacementHint({
          newCardId: String(normalizedCreated.id),
          anchorCardId,
          updatedAt: Date.now(),
        });
      }
      const normalizedCreateIndex = Number.isInteger(created?.index)
        ? created.index
        : index;

      setBookmarks((prev) => {
        let next = prev;

        if (normalizedCreated.parentId) {
          next = insertBookmarkToFolders(
            next,
            normalizedCreated.parentId,
            normalizedCreated,
            normalizedCreateIndex
          );
        }

        const alreadyExists = next.some(
          (folder) => String(folder.id) === String(normalizedCreated.id)
        );
        if (alreadyExists) {
          return next;
        }

        const anchorId = card?.id ? String(card.id) : '';
        const anchorIndex = anchorId
          ? next.findIndex((folder) => String(folder.id) === anchorId)
          : -1;

        if (anchorIndex !== -1) {
          const withInsertedCard = [...next];
          withInsertedCard.splice(anchorIndex + 1, 0, normalizedCreated);
          return withInsertedCard;
        }

        return [...next, normalizedCreated];
      });

      setCreateFolderTarget(null);
    } catch (error) {
      console.error('Failed to create folder:', error);
      window.alert('Failed to create folder, please try again');
    } finally {
      setCreatingFolder(false);
    }
  };

  const handleBookmarkDeleted = (bookmarkId) => {
    setBookmarks((prev) => removeBookmarkFromFolders(prev, bookmarkId));
  };

  const handleBookmarkCreated = ({ parentId, bookmark, index }) => {
    if (!parentId || !bookmark) return;

    const normalizedParentId = String(parentId);
    const normalizedBookmark = {
      ...bookmark,
      parentId: String(bookmark.parentId || normalizedParentId),
      ...(bookmark.url ? {} : { children: bookmark.children || [] }),
    };

    setBookmarks((prev) => {
      let next = insertBookmarkToFolders(prev, normalizedParentId, normalizedBookmark, index);

      if (!normalizedBookmark.url) {
        const existsAsCard = next.some((folder) => String(folder.id) === String(normalizedBookmark.id));
        if (!existsAsCard) {
          next = [...next, normalizedBookmark];
        }
      }

      return next;
    });
  };

  const handleBookmarkUpdated = ({
    id,
    title,
    url,
    parentId,
    previousParentId,
  }) => {
    setBookmarks((prev) => {
      const currentBookmark = findBookmarkInFolders(prev, id);
      if (!currentBookmark) return prev;

      const fallbackParentId = currentBookmark.parentId ? String(currentBookmark.parentId) : '';
      const normalizedNextParentId = parentId ? String(parentId) : fallbackParentId;
      const normalizedPrevParentId = previousParentId
        ? String(previousParentId)
        : fallbackParentId;

      const nextBookmark = {
        ...currentBookmark,
        ...(title !== undefined ? { title } : {}),
        ...(url !== undefined ? { url } : {}),
        ...(normalizedNextParentId ? { parentId: normalizedNextParentId } : {}),
      };

      if (
        normalizedNextParentId &&
        normalizedPrevParentId &&
        normalizedNextParentId === normalizedPrevParentId
      ) {
        return updateBookmarkInFolders(prev, id, () => nextBookmark);
      }

      const removed = removeBookmarkFromFolders(prev, id);
      if (!normalizedNextParentId) {
        return removed;
      }
      return appendBookmarkToFolder(removed, normalizedNextParentId, nextBookmark);
    });
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  return (
    <div className="dashboard-container">
      <div className="header-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '32px', gap: '12px' }}>
        <div className="search-bar" style={{ margin: 0, flex: 1, maxWidth: '600px', position: 'relative' }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="search-icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input 
            type="text" 
            placeholder="Search bookmarks..." 
            className="search-input"
            ref={searchInputRef}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery.trim() && (
            <button
              type="button"
              className="search-clear-btn"
              aria-label="Clear search"
              onMouseDown={(event) => event.preventDefault()}
              onClick={handleClearSearch}
            >
              ×
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={toggleShowIcons}
          title={showIcons ? 'Hide icons' : 'Show icons'}
          aria-label={showIcons ? 'Hide icons' : 'Show icons'}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: showIcons ? 'var(--text-main)' : 'var(--text-muted)',
            padding: '8px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background-color 0.2s, color 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
        >
          {showIcons ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
        <button
          type="button"
          onClick={toggleSelectionMode}
          title={selectionMode ? 'Cancel selection' : 'Select bookmarks'}
          aria-label={selectionMode ? 'Cancel selection' : 'Select bookmarks'}
          style={{
            background: selectionMode ? 'rgba(52, 152, 219, 0.2)' : 'transparent',
            border: selectionMode ? '1px solid rgba(52, 152, 219, 0.5)' : '1px solid transparent',
            cursor: 'pointer',
            color: selectionMode ? 'white' : 'rgba(255, 255, 255, 0.7)',
            padding: '8px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background-color 0.2s, color 0.2s',
          }}
        >
          {selectionMode ? <CheckSquare size={20} /> : <Square size={20} />}
        </button>
      </div>

      {loading ? (
        <div style={{textAlign: 'center', marginTop: 50}}>Loading...</div>
      ) : (
        <Board
          initialCards={filteredBookmarks}
          allFolders={bookmarks}
          onEditCard={(card) => setEditingCard(card)}
          onCreateFolder={handleOpenCreateFolderDialog}
          onRefresh={refresh}
          onBookmarkDeleted={handleBookmarkDeleted}
          onBookmarkUpdated={handleBookmarkUpdated}
          columns={columns}
          newCardPlacementHint={newCardPlacementHint}
          showIcons={showIcons}
          selectionMode={selectionMode}
          selectedIds={selectedIds}
          onToggleSelection={toggleBookmarkSelection}
        />
      )}

      {selectionMode && selectedCount > 0 && (
        <SelectionBar
          selectedCount={selectedCount}
          onMoveTo={() => setBatchMoveTarget(true)}
          onClear={clearSelection}
        />
      )}
      
      {editingCard && (
        <EditDialog 
          card={editingCard} 
          allFolders={bookmarks}
          onClose={() => setEditingCard(null)} 
          onBookmarkDeleted={handleBookmarkDeleted}
          onBookmarkUpdated={handleBookmarkUpdated}
          onBookmarkCreated={handleBookmarkCreated}
          onRefresh={() => {
             refresh();
          }}
        />
      )}

      <CreateFolderDialog
        key={createFolderTarget ? String(createFolderTarget.id) : 'create-folder-dialog-closed'}
        targetCard={createFolderTarget}
        defaultParentLabel="Bookmarks Bar"
        saving={creatingFolder}
        onCancel={() => {
          if (creatingFolder) return;
          setCreateFolderTarget(null);
        }}
        onSubmit={handleCreateFolder}
      />

      {batchMoveTarget && (
        <BatchMoveDialog
          folders={bookmarks}
          onCancel={() => setBatchMoveTarget(null)}
          onConfirm={handleBatchMove}
          moving={batchMoving}
        />
      )}
    </div>
  );
}

export default App;