import { useDroppable } from '@dnd-kit/core';

export const BOOKMARK_EDIT_DROPZONE_ID = 'bookmark-edit-dropzone';

export default function BookmarkEditDropZone({ isItemDragging }) {
  const { isOver, setNodeRef } = useDroppable({
    id: BOOKMARK_EDIT_DROPZONE_ID,
    data: {
      type: 'BookmarkEditZone',
    },
  });

  const className = `bookmark-edit-dropzone ${isOver && isItemDragging ? 'is-over' : ''}`;

  return (
    <aside className="board-side-column">
      <div ref={setNodeRef} className={className}>
        <span className="bookmark-edit-dropzone-title">Edit Bookmark</span>
        <span className="bookmark-edit-dropzone-hint">Drop here</span>
      </div>
    </aside>
  );
}
