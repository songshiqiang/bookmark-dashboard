import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import BookmarkItem from './BookmarkItem';

export default function SortableItem({ data, containerId, onEditItem, showIcons = true, selectionMode = false, selectedIds = new Set(), onToggleSelection }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: data.id,
    data: {
      type: 'Item',
      item: data,
      containerId
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (isDragging) {
    return (
       <div 
         ref={setNodeRef} 
         style={{...style, opacity: 0.4, height: 32, margin: '8px 16px', borderRadius: 4, background: 'var(--hover-bg)', border: '1px dashed var(--text-muted)'}}
       />
    )
  }

  return (
    <div ref={setNodeRef} style={style}>
      <BookmarkItem
        data={data}
        listeners={listeners}
        attributes={attributes}
        onEdit={
          onEditItem
            ? () => onEditItem(data, containerId)
            : undefined
        }
        showIcons={showIcons}
        selectionMode={selectionMode}
        isSelected={selectedIds.has(String(data.id))}
        onToggleSelection={onToggleSelection}
      />
    </div>
  );
}