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
  showIcons = true,
  selectionMode = false,
  selectedIds = new Set(),
  onToggleSelection,
}) {
  const children = data.children || [];
  const visibleItems = children.filter((item) => Boolean(item.url));
  const itemIds = visibleItems.map((item) => item.id);

  return (
    <div className={`card-container ${isDragging ? 'is-dragging' : ''} ${isOverlay ? 'is-overlay' : ''}`}>
      <div className="card-header" {...listeners}>
        <span>{data.title}</span>
        <div className="card-actions" onPointerDown={e => e.stopPropagation()}>
           <button title="Edit card" onClick={() => onEditCard && onEditCard(data)} type="button"><Edit2 size={14} /></button>
        </div>
      </div>
      
      <ul className="card-list">
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          {visibleItems.map(item => (
            <SortableItem
              key={item.id}
              data={item}
              containerId={data.id}
              onEditItem={onEditItem}
              showIcons={showIcons}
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