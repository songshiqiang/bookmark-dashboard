import React from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import SortableItem from './SortableItem';
import { Edit2, MoreHorizontal } from 'lucide-react';

export default function Card({
  data,
  listeners,
  isDragging,
  isOverlay,
  onEditCard,
  onEditItem,
  selectionMode = false,
  selectedIds = new Set(),
  onToggleSelection,
}) {
  const children = data.children || [];
  const visibleItems = children.filter((item) => Boolean(item.url));
  const itemIds = visibleItems.map((item) => item.id);

  return (
    <div className={`card-container ${isDragging ? 'is-dragging' : ''} ${isOverlay ? 'is-overlay' : ''}`}>
      {/* Listeners applied to the entire header area for card dragging */}
      <div className="card-header" {...listeners}>
        <span>{data.title}</span>
        <div className="card-actions" onPointerDown={e => e.stopPropagation()}>
           <button title="Edit card" onClick={() => onEditCard && onEditCard(data)} type="button"><Edit2 size={14} /></button>
        </div>
      </div>
      
      {/* Container where drag Items can be dropped inside the card */}
      {/* TODO: A Droppable layer is needed here so even empty lists can accept drops. Using SortableContext as a fallback for simplicity */}
      <ul className="card-list">
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          {visibleItems.map(item => (
            <SortableItem
              key={item.id}
              data={item}
              containerId={data.id}
              onEditItem={onEditItem}
              selectionMode={selectionMode}
              selectedIds={selectedIds}
              onToggleSelection={onToggleSelection}
            />
          ))}
        </SortableContext>
      </ul>
    </div>
  );
}
