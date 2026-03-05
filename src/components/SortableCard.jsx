import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Card from './Card';

export default function SortableCard({ data, isOverlay, onEditCard }) {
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
         style={{...style, opacity: 0.3, width: 'var(--card-width)', minHeight: 150, background: 'var(--hover-bg)', borderRadius: 'var(--radius-card)', border: '2px dashed var(--accent)'}} 
      />
    );
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
       <Card data={data} listeners={listeners} isDragging={isDragging} isOverlay={isOverlay} onEditCard={onEditCard} />
    </div>
  );
}
