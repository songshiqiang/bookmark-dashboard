import { useState, useMemo } from 'react';
import { X, Loader2 } from 'lucide-react';

export default function BatchMoveDialog({ folders, onCancel, onConfirm, moving }) {
  const [selectedFolderId, setSelectedFolderId] = useState('');

  const folderOptions = useMemo(() => {
    return (folders || []).map((folder) => ({
      id: String(folder.id),
      title: folder.title || `Folder ${folder.id}`,
    }));
  }, [folders]);

  const handleConfirm = () => {
    if (!selectedFolderId) {
      window.alert('Please select a folder');
      return;
    }
    onConfirm(selectedFolderId);
  };

  return (
    <div
      className="dialog-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget && !moving) {
          onCancel();
        }
      }}
    >
      <div className="bookmark-edit-dialog" onClick={(event) => event.stopPropagation()}>
        <div className="bookmark-edit-header">
          <h3>Move Bookmarks</h3>
          <button
            type="button"
            className="dialog-close-btn"
            onClick={onCancel}
            disabled={moving}
          >
            <X size={20} />
          </button>
        </div>

        <div className="bookmark-edit-body">
          <label className="bookmark-edit-field">
            <span>Select destination folder</span>
            <select
              value={selectedFolderId}
              onChange={(event) => setSelectedFolderId(event.target.value)}
              disabled={moving || folderOptions.length === 0}
            >
              <option value="" disabled>
                Choose a folder...
              </option>
              {folderOptions.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="bookmark-edit-footer">
          <div style={{ flex: 1 }} />
          <div className="bookmark-edit-actions-right">
            <button
              type="button"
              className="primary-btn"
              onClick={handleConfirm}
              disabled={moving || !selectedFolderId}
            >
              {moving ? (
                <>
                  <Loader2 size={16} style={{ animation: 'spin 1s linear infinite', marginRight: 6 }} />
                  Moving...
                </>
              ) : (
                'Move'
              )}
            </button>
            <button
              type="button"
              className="bookmark-edit-cancel"
              onClick={onCancel}
              disabled={moving}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}