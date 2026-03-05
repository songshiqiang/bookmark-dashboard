import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const DEFAULT_FOLDER_TITLE = 'New Folder';

export default function CreateFolderDialog({
  targetCard,
  defaultParentLabel = 'Bookmarks Bar',
  saving = false,
  onCancel,
  onSubmit,
}) {
  const [title, setTitle] = useState('');
  const shouldCloseOnOverlayClickRef = useRef(false);
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (!targetCard) return;
    setTitle('');

    const frame = window.requestAnimationFrame(() => {
      if (titleInputRef.current) {
        titleInputRef.current.focus();
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [targetCard]);

  if (!targetCard) return null;

  const handleCreate = async () => {
    if (!onSubmit || saving) return;
    await onSubmit(title);
  };

  const handleOverlayPointerDown = (event) => {
    shouldCloseOnOverlayClickRef.current = event.target === event.currentTarget;
  };

  const handleOverlayClick = (event) => {
    const isOverlayClick = event.target === event.currentTarget;
    if (isOverlayClick && shouldCloseOnOverlayClickRef.current && !saving) {
      onCancel?.();
    }
    shouldCloseOnOverlayClickRef.current = false;
  };

  return (
    <div
      className="dialog-overlay"
      onPointerDown={handleOverlayPointerDown}
      onClick={handleOverlayClick}
    >
      <div className="create-folder-dialog" onClick={(event) => event.stopPropagation()}>
        <div className="create-folder-header">
          <h3>New Folder</h3>
          <button
            type="button"
            className="dialog-close-btn"
            onClick={onCancel}
            disabled={saving}
          >
            <X size={20} />
          </button>
        </div>

        <div className="create-folder-body">
          <p className="create-folder-hint">
            Created in <strong>{defaultParentLabel}</strong> by default
          </p>
          <label className="bookmark-edit-field">
            <span>Folder Name</span>
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={DEFAULT_FOLDER_TITLE}
              disabled={saving}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleCreate();
                }
                if (event.key === 'Escape' && !saving) {
                  onCancel?.();
                }
              }}
            />
          </label>
        </div>

        <div className="create-folder-footer">
          <button
            type="button"
            className="bookmark-edit-cancel"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={handleCreate}
            disabled={saving}
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
}
