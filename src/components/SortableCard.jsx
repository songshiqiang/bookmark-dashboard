import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import Card from './Card';

export default function SortableCard({
  data,
  isOverlay,
  onEditCard,
  onEditItem,
  isColumnTail = false,
  onQuickAdd,
  selectionMode = false,
  selectedIds = new Set(),
  onToggleSelection,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transition,
    isDragging
  } = useSortable({
    id: data.id,
    data: {
      type: 'Card',
      card: data,
    }
  });

  // Don't apply dnd-kit's transform to non-dragging cards.
  // Board already reorders cards in state during onDragMove, so applying
  // transform offsets here would cause getBoundingClientRect() to return
  // shifted values, breaking getCardInsertTargetInColumn's insert logic.
  const style = {
    transition,
  };

  if (isDragging && !isOverlay) {
    return (
      <div
        ref={setNodeRef}
        className="board-card-shell"
        data-card-id={data.id}
        style={{ width: '100%' }}
      >
        <div aria-hidden="true" style={{ visibility: 'hidden', pointerEvents: 'none' }}>
          <Card data={data} />
        </div>
      </div>
    );
  }

  const wrapperClassName = `board-card-shell ${isColumnTail ? 'has-tail-add' : ''}`;

  return (
    <div ref={setNodeRef} className={wrapperClassName} data-card-id={data.id} style={style} {...attributes}>
       <Card
         data={data}
         listeners={listeners}
         isDragging={isDragging}
         isOverlay={isOverlay}
         onEditCard={onEditCard}
         onEditItem={onEditItem}
         selectionMode={selectionMode}
         selectedIds={selectedIds}
         onToggleSelection={onToggleSelection}
       />
       {isColumnTail && !isOverlay && (
         <div className="card-tail-add-zone" onPointerDown={(event) => event.stopPropagation()}>
           <button
             type="button"
             className="card-tail-add-btn"
             onClick={(event) => {
               event.stopPropagation();
               if (onQuickAdd) onQuickAdd(data);
             }}
           >
             <Plus size={20} />
             <span>Add Folder</span>
           </button>
         </div>
       )}
    </div>
  );
}
