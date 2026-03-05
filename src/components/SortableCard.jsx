import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus } from 'lucide-react';
import Card from './Card';

export default function SortableCard({
  data,
  isOverlay,
  onEditCard,
  onEditItem,
  isColumnTail = false,
  onQuickAdd,
}) {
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
      type: 'Card',
      card: data,
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (isDragging && !isOverlay) {
    return (
      <div 
         ref={setNodeRef} 
         className="board-card-shell"
         data-card-id={data.id}
         style={{...style, opacity: 0.3, width: '100%', minHeight: 150, background: 'var(--hover-bg)', borderRadius: 'var(--radius-card)', border: '2px dashed var(--accent)'}} 
      />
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
