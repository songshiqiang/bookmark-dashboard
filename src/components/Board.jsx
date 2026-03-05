import React, { useState, useEffect, useRef, useLayoutEffect, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';

import SortableCard from './SortableCard';
import BookmarkItem from './BookmarkItem';
import Card from './Card';
import { moveBookmark } from '../lib/bookmarks';

export default function Board({ initialCards, onEditCard, columns }) {
  const [cards, setCards] = useState(initialCards);
  const [activeId, setActiveId] = useState(null);
  const [activeType, setActiveType] = useState(null);
  const [activeData, setActiveData] = useState(null);
  const [effectiveColumns, setEffectiveColumns] = useState(() => Math.max(1, columns));
  const boardRef = useRef(null);

  useEffect(() => {
    setCards(initialCards);
  }, [initialCards]);

  const recalculateEffectiveColumns = useCallback(() => {
    const boardElement = boardRef.current;
    if (!boardElement || activeId) return;

    const maxColumnsByCards = Math.max(1, cards.length || 1);
    const maxColumns = Math.min(Math.max(1, columns), maxColumnsByCards);
    const cardElements = boardElement.querySelectorAll('.card-container');

    if (!cardElements.length) {
      setEffectiveColumns(maxColumns);
      return;
    }

    const boardHeight = boardElement.clientHeight;
    if (!boardHeight) {
      setEffectiveColumns(maxColumns);
      return;
    }

    const columnGap = Number.parseFloat(window.getComputedStyle(boardElement).columnGap) || 0;
    let usedColumns = 1;
    let currentColumnHeight = 0;

    cardElements.forEach((cardElement) => {
      const cardHeight = cardElement.getBoundingClientRect().height;
      if (cardHeight <= 0) return;

      if (currentColumnHeight === 0) {
        currentColumnHeight = cardHeight;
        return;
      }

      if (currentColumnHeight + columnGap + cardHeight <= boardHeight) {
        currentColumnHeight += columnGap + cardHeight;
      } else {
        usedColumns += 1;
        currentColumnHeight = cardHeight;
      }
    });

    const nextColumns = Math.max(1, Math.min(maxColumns, usedColumns));
    setEffectiveColumns((prev) => (prev === nextColumns ? prev : nextColumns));
  }, [activeId, cards, columns]);

  useLayoutEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      recalculateEffectiveColumns();
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [recalculateEffectiveColumns]);

  useEffect(() => {
    const handleResize = () => {
      window.requestAnimationFrame(() => {
        recalculateEffectiveColumns();
      });
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [recalculateEffectiveColumns]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const onDragStart = (event) => {
    const { active } = event;
    const type = active.data.current?.type;
    setActiveId(active.id);
    setActiveType(type);
    
    if (type === 'Card') {
      setActiveData(active.data.current.card);
    } else {
      setActiveData(active.data.current.item);
    }
  };

  const onDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;
    
    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    const isActiveItem = active.data.current?.type === 'Item';
    const isOverItem = over.data.current?.type === 'Item';
    const isOverCard = over.data.current?.type === 'Card';

    if (!isActiveItem) return;

    // Item 拖拽跨区域过境
    const activeContainerId = active.data.current.containerId;
    const overContainerId = isOverItem ? over.data.current.containerId : overId;

    if (!activeContainerId || !overContainerId || activeContainerId === overContainerId) {
      return;
    }

    setCards((prev) => {
      const activeContainerIndex = prev.findIndex(c => c.id === activeContainerId);
      const overContainerIndex = prev.findIndex(c => c.id === overContainerId);

      if (activeContainerIndex === -1 || overContainerIndex === -1) {
        return prev;
      }

      const newCards = [...prev];
      const activeItems = [...newCards[activeContainerIndex].children];
      const overItems = [...newCards[overContainerIndex].children];

      const activeItemIndex = activeItems.findIndex(i => i.id === activeId);
      const activeItemProps = activeItems[activeItemIndex];

      activeItems.splice(activeItemIndex, 1);
      
      const overItemIndex = isOverItem 
         ? overItems.findIndex(i => i.id === overId) 
         : overItems.length;

      // 如果目标是另外一个卡片中间，则插入
      overItems.splice(overItemIndex, 0, activeItemProps);

      newCards[activeContainerIndex] = { ...newCards[activeContainerIndex], children: activeItems };
      newCards[overContainerIndex] = { ...newCards[overContainerIndex], children: overItems };

      // 修改 active 的在途归属标记
      active.data.current.containerId = overContainerId;

      return newCards;
    });
  };

  const onDragEnd = async (event) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveType(null);
    setActiveData(null);

    if (!over) return;
    
    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    if (active.data.current?.type === 'Card') {
      const activeIndex = cards.findIndex(c => c.id === activeId);
      const overIndex = cards.findIndex(c => c.id === overId);

      const newCards = arrayMove(cards, activeIndex, overIndex);
      setCards(newCards);
      
      // 同步到 chrome：获取要放到哪一个节点之前或者后面
      // 因为 chrome api 的 move 需要 parentId 和 index
      const targetCard = newCards[overIndex];
      // 这个卡片实际的 index (在 Chrome 源数据中的位置可能不太好完全同步，依赖父节点的全量子树)
      // 为简化，可以找到当前父节点并调用 moveBookmark
      // 因为只是演示效果，真实的落地需要重新获取该节点的 parentId 并计算相对 offset 
      if (typeof chrome !== 'undefined' && chrome.bookmarks) {
         chrome.bookmarks.get(targetCard.id, (nodes) => {
           if (nodes[0].parentId) {
              moveBookmark(activeId, { parentId: nodes[0].parentId, index: overIndex });
           }
         });
      }
      return;
    }

    if (active.data.current?.type === 'Item') {
      const containerId = active.data.current.containerId;
      const containerIndex = cards.findIndex(c => c.id === containerId);
      
      if (containerIndex !== -1) {
        const items = [...(cards[containerIndex].children || [])];
        const activeIndex = items.findIndex(i => i.id === activeId);
        const overIndex = items.findIndex(i => i.id === overId);

        if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
          // 同容器内排序
          const newCards = [...cards];
          newCards[containerIndex] = {
            ...newCards[containerIndex],
            children: arrayMove(items, activeIndex, overIndex)
          };
          setCards(newCards);

          // 同步到 Chrome API
          moveBookmark(activeId, { parentId: containerId, index: overIndex });
        } else if (activeIndex !== -1) {
          // 跨容器拖拽结束：onDragOver 已处理 UI 更新，这里只需同步 Chrome API
          // 使用当前在新容器中的位置
          moveBookmark(activeId, { parentId: containerId, index: activeIndex });
        }
      }
    }
  };

  const dropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: {
        active: {
          opacity: '0.4',
        },
      },
    }),
  };

  const cardIds = cards.map(c => c.id);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div ref={boardRef} className="board-area" style={{ columnCount: effectiveColumns }}>
        <SortableContext items={cardIds} strategy={rectSortingStrategy}>
          {cards.map(card => (
            <SortableCard key={card.id} data={card} onEditCard={onEditCard} />
          ))}
        </SortableContext>
      </div>

      <DragOverlay dropAnimation={dropAnimation}>
        {activeId ? (
          activeType === 'Card' ? (
            <Card data={activeData} isOverlay />
          ) : (
            <div style={{ background: 'var(--bg-card)', borderRadius: 4, boxShadow: 'var(--shadow-lg)' }}>
              <BookmarkItem data={activeData} />
            </div>
          )
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
