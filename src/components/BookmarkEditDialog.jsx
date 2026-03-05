import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { moveBookmark, removeBookmark, updateBookmark } from '../lib/bookmarks';

export default function BookmarkEditDialog({
  bookmark,
  folders,
  onClose,
  onRefresh,
  onBookmarkDeleted,
  onBookmarkUpdated,
}) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [parentId, setParentId] = useState('');
  const [saving, setSaving] = useState(false);
  const shouldCloseOnOverlayClickRef = useRef(false);
  const isFolder = !bookmark?.url;

  const folderOptions = useMemo(() => {
    return (folders || []).map((folder) => ({
      id: String(folder.id),
      title: folder.title || `Folder ${folder.id}`,
    }));
  }, [folders]);

  useEffect(() => {
    if (!bookmark) return;

    const nextTitle = bookmark.title || '';
    const nextUrl = bookmark.url || '';
    const currentParent = bookmark.parentId || bookmark.containerId || '';
    const fallbackParent = folderOptions[0]?.id || '';

    setTitle(nextTitle);
    setUrl(nextUrl);
    setParentId(currentParent ? String(currentParent) : fallbackParent);
  }, [bookmark, folderOptions]);

  if (!bookmark) return null;

  const handleSave = async () => {
    const nextTitle = title.trim();
    const nextUrl = url.trim();

    if (!nextTitle) {
      window.alert('Title cannot be empty');
      return;
    }

    if (!isFolder && !nextUrl) {
      window.alert('URL cannot be empty');
      return;
    }

    setSaving(true);
    try {
      const changes = { title: nextTitle };
      if (!isFolder) {
        changes.url = nextUrl;
      }
      await updateBookmark(bookmark.id, changes);

      const currentParentId = String(bookmark.parentId || bookmark.containerId || '');
      if (parentId && parentId !== currentParentId) {
        await moveBookmark(bookmark.id, { parentId });
      }

      if (onBookmarkUpdated) {
        onBookmarkUpdated({
          id: bookmark.id,
          title: nextTitle,
          ...(isFolder ? {} : { url: nextUrl }),
          parentId: parentId || currentParentId,
          previousParentId: currentParentId,
        });
      } else if (onRefresh) {
        await onRefresh();
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await removeBookmark(bookmark.id);

      if (onBookmarkDeleted) {
        onBookmarkDeleted(bookmark.id);
      } else if (onRefresh) {
        await onRefresh();
      }

      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleOverlayPointerDown = (event) => {
    shouldCloseOnOverlayClickRef.current = event.target === event.currentTarget;
  };

  const handleOverlayClick = (event) => {
    const isOverlayClick = event.target === event.currentTarget;
    if (isOverlayClick && shouldCloseOnOverlayClickRef.current) {
      onClose();
    }
    shouldCloseOnOverlayClickRef.current = false;
  };

  return (
    <div
      className="dialog-overlay"
      onPointerDown={handleOverlayPointerDown}
      onClick={handleOverlayClick}
    >
      <div className="bookmark-edit-dialog" onClick={(event) => event.stopPropagation()}>
        <div className="bookmark-edit-header">
          <h3>Edit Bookmark</h3>
          <button type="button" className="dialog-close-btn" onClick={onClose} disabled={saving}>
            <X size={20} />
          </button>
        </div>

        <div className="bookmark-edit-body">
          <label className="bookmark-edit-field">
            <span>Title</span>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Please enter a title"
              disabled={saving}
            />
          </label>

          <label className="bookmark-edit-field">
            <span>URL</span>
            <input
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder={isFolder ? "Folders don't have a URL" : 'https://'}
              disabled={saving || isFolder}
            />
          </label>

          <label className="bookmark-edit-field">
            <span>Folder</span>
            <select
              value={parentId}
              onChange={(event) => setParentId(event.target.value)}
              disabled={saving || folderOptions.length === 0}
            >
              {folderOptions.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="bookmark-edit-footer">
          <button
            type="button"
            className="bookmark-edit-delete"
            onClick={handleDelete}
            disabled={saving}
          >
            Delete Bookmark
          </button>

          <div className="bookmark-edit-actions-right">
            <button
              type="button"
              className="primary-btn"
              onClick={handleSave}
              disabled={saving}
            >
              Save
            </button>
            <button
              type="button"
              className="bookmark-edit-cancel"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
