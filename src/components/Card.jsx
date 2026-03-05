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
}) {
  const children = data.children || [];
  const visibleItems = children.filter((item) => Boolean(item.url));
  const itemIds = visibleItems.map((item) => item.id);

  return (
    <div className={`card-container ${isDragging ? 'is-dragging' : ''} ${isOverlay ? 'is-overlay' : ''}`}>
      {/* 这里的 listeners 作用于整个头部区域进行卡片拖动 */}
      <div className="card-header" {...listeners}>
        <span>{data.title}</span>
        <div className="card-actions" onPointerDown={e => e.stopPropagation()}>
           <button title="编辑该卡片" onClick={() => onEditCard && onEditCard(data)} type="button"><Edit2 size={14} /></button>
        </div>
      </div>
      
      {/* 卡片内部可以释放拖拽 Item 的容器 */}
      {/* TODO: 这里需要一个 Droppable 层使得即使空列表也能接受放入，为简便，使用SortableContext兜底 */}
      <ul className="card-list">
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          {visibleItems.map(item => (
            <SortableItem
              key={item.id}
              data={item}
              containerId={data.id}
              onEditItem={onEditItem}
            />
          ))}
        </SortableContext>
      </ul>
    </div>
  );
}
