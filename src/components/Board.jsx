import React, { useState, useEffect, useRef, useLayoutEffect, useCallback, useMemo } from 'react';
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
import BookmarkEditDialog from './BookmarkEditDialog';
import { moveBookmark } from '../lib/bookmarks';
import {
  mergeVisibleCardOrder,
  sortCardsByPersistedOrder,
  syncCardOrderWithCards,
} from '../lib/boardLayout';

const CARD_ORDER_STORAGE_KEY = 'dashboard-card-order';
const CARD_COLUMN_STORAGE_KEY = 'dashboard-card-column-map';
const CARD_COLUMN_COUNT_KEY = 'dashboard-card-column-count';

const arraysEqual = (left, right) =>
  left.length === right.length && left.every((value, index) => value === right[index]);

const readPersistedCardOrder = () => {
  try {
    const raw = localStorage.getItem(CARD_ORDER_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set();
    return parsed.reduce((acc, id) => {
      const normalizedId = String(id);
      if (seen.has(normalizedId)) return acc;
      seen.add(normalizedId);
      acc.push(normalizedId);
      return acc;
    }, []);
  } catch (error) {
    console.warn('Failed to parse persisted card order:', error);
    return [];
  }
};

const readPersistedCardColumnMap = () => {
  try {
    const raw = localStorage.getItem(CARD_COLUMN_STORAGE_KEY);
    if (!raw) return {};

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    return Object.entries(parsed).reduce((acc, [id, value]) => {
      const nextValue = Number.parseInt(String(value), 10);
      if (Number.isInteger(nextValue) && nextValue >= 0) {
        acc[String(id)] = nextValue;
      }
      return acc;
    }, {});
  } catch (error) {
    console.warn('Failed to parse persisted card positions:', error);
    return {};
  }
};

export default function Board({
  initialCards,
  allFolders,
  onEditCard,
  onCreateFolder,
  onRefresh,
  onBookmarkDeleted,
  onBookmarkUpdated,
  columns,
  newCardPlacementHint,
  showIcons = true,
  selectionMode = false,
  selectedIds = new Set(),
  onToggleSelection,
}) {
  const [cards, setCards] = useState(initialCards);
  const [activeId, setActiveId] = useState(null);
  const [activeType, setActiveType] = useState(null);
  const [activeData, setActiveData] = useState(null);
  const [editingBookmark, setEditingBookmark] = useState(null);
  const [effectiveColumns, setEffectiveColumns] = useState(() => Math.max(1, columns));
  const [cardOrder, setCardOrder] = useState(() => readPersistedCardOrder());
  const [cardColumnMap, setCardColumnMap] = useState(() => readPersistedCardColumnMap());
  const boardRef = useRef(null);
  const boardMainRef = useRef(null);
  const dragPreviewCardsRef = useRef(cards);
  const latestCardsRef = useRef(cards);
  const lastCardDragTopRef = useRef(null);
  const orderedAllFolders = useMemo(
    () => sortCardsByPersistedOrder(allFolders || [], cardOrder),
    [allFolders, cardOrder]
  );
  const stableCards = useMemo(
    () => (orderedAllFolders.length ? orderedAllFolders : cards),
    [orderedAllFolders, cards]
  );

  useEffect(() => {
    setCards(sortCardsByPersistedOrder(initialCards, cardOrder));
  }, [initialCards, cardOrder]);

  useEffect(() => {
    latestCardsRef.current = cards;
  }, [cards]);

  useEffect(() => {
    const cardsForOrder =
      orderedAllFolders.length > 0 ? orderedAllFolders : initialCards || [];

    setCardOrder((prev) => {
      const next = syncCardOrderWithCards(cardsForOrder, prev);
      return arraysEqual(prev, next) ? prev : next;
    });
  }, [orderedAllFolders, initialCards]);

  useEffect(() => {
    try {
      localStorage.setItem(CARD_ORDER_STORAGE_KEY, JSON.stringify(cardOrder));
    } catch (error) {
      console.warn('Failed to persist card order:', error);
    }
  }, [cardOrder]);

  useEffect(() => {
    try {
      const persistedColumnCount = Number.parseInt(
        localStorage.getItem(CARD_COLUMN_COUNT_KEY) || '',
        10
      );

      if (!Number.isInteger(persistedColumnCount) || persistedColumnCount !== columns) {
        localStorage.removeItem(CARD_COLUMN_STORAGE_KEY);
        setCardColumnMap({});
      }

      localStorage.setItem(CARD_COLUMN_COUNT_KEY, String(columns));
    } catch (error) {
      console.warn('Failed to sync persisted column count:', error);
    }
  }, [columns]);

  useEffect(() => {
    try {
      localStorage.setItem(CARD_COLUMN_STORAGE_KEY, JSON.stringify(cardColumnMap));
    } catch (error) {
      console.warn('Failed to persist card positions:', error);
    }
  }, [cardColumnMap]);

  useEffect(() => {
    setCardColumnMap((prev) => {
      const columnCount = Math.max(1, effectiveColumns);
      const nextMap = {};
      const columnLoad = Array.from({ length: columnCount }, () => 0);

      stableCards.forEach((card) => {
        const id = String(card.id);
        const assignedColumn = prev[id];
        if (
          Number.isInteger(assignedColumn) &&
          assignedColumn >= 0 &&
          assignedColumn < columnCount
        ) {
          nextMap[id] = assignedColumn;
          columnLoad[assignedColumn] += 1;
        }
      });

      const preservedKeys = Object.keys(nextMap);
      const preservedColumns = new Set(preservedKeys.map((key) => nextMap[key]));
      const shouldResetDegenerateMap =
        preservedKeys.length === stableCards.length &&
        columnCount > 1 &&
        preservedColumns.size <= 1;

      if (shouldResetDegenerateMap) {
        preservedKeys.forEach((key) => {
          delete nextMap[key];
        });
        columnLoad.fill(0);
      }

      const getLeastLoadedColumn = () => {
        let target = 0;
        for (let index = 1; index < columnLoad.length; index += 1) {
          if (columnLoad[index] < columnLoad[target]) {
            target = index;
          }
        }
        return target;
      };

      const hasPreservedAssignment = Object.keys(nextMap).length > 0;

      if (!hasPreservedAssignment) {
        stableCards.forEach((card, index) => {
          const id = String(card.id);
          const targetColumn = index % columnCount;
          nextMap[id] = targetColumn;
          columnLoad[targetColumn] += 1;
        });
      } else {
        stableCards.forEach((card, index) => {
          const id = String(card.id);
          if (nextMap[id] !== undefined) return;

          let targetColumn;

          for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
            const leftId = String(stableCards[cursor].id);
            if (nextMap[leftId] !== undefined) {
              targetColumn = nextMap[leftId];
              break;
            }
          }

          if (targetColumn === undefined) {
            for (let cursor = index + 1; cursor < stableCards.length; cursor += 1) {
              const rightId = String(stableCards[cursor].id);
              if (nextMap[rightId] !== undefined) {
                targetColumn = nextMap[rightId];
                break;
              }
            }
          }

          if (targetColumn === undefined) {
            targetColumn = getLeastLoadedColumn();
          }

          nextMap[id] = targetColumn;
          columnLoad[targetColumn] += 1;
        });
      }

      const prevKeys = Object.keys(prev);
      const nextKeys = Object.keys(nextMap);
      if (prevKeys.length === nextKeys.length) {
        const hasDifference = nextKeys.some((key) => prev[key] !== nextMap[key]);
        if (!hasDifference) return prev;
      }

      return nextMap;
    });
  }, [stableCards, effectiveColumns]);

  const recalculateEffectiveColumns = useCallback(() => {
    const nextColumns = Math.max(1, columns);
    setEffectiveColumns((prev) => (prev === nextColumns ? prev : nextColumns));
  }, [columns]);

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

  useEffect(() => {
    const boardElement = boardRef.current;
    if (!boardElement || typeof ResizeObserver === 'undefined') return undefined;
    const observeTarget = boardMainRef.current || boardElement;

    const resizeObserver = new ResizeObserver(() => {
      window.requestAnimationFrame(() => {
        recalculateEffectiveColumns();
      });
    });

    resizeObserver.observe(observeTarget);
    return () => {
      resizeObserver.disconnect();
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

  const moveBookmarkAndRefresh = useCallback(
    async (bookmarkId, targetData) => {
      await moveBookmark(bookmarkId, targetData);
      if (onRefresh) {
        await onRefresh({ silent: true });
      }
    },
    [onRefresh]
  );

  const getColumnIndexFromX = useCallback((x) => {
    if (!Number.isFinite(x)) return null;
    const columnElements = Array.from(
      boardMainRef.current?.querySelectorAll('.board-masonry-column') || []
    );
    if (!columnElements.length) return null;

    for (let index = 0; index < columnElements.length; index += 1) {
      const rect = columnElements[index].getBoundingClientRect();
      if (x >= rect.left && x <= rect.right) {
        return index;
      }
    }

    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;
    columnElements.forEach((element, index) => {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const distance = Math.abs(centerX - x);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  }, []);

  const getDragCardTargetColumnIndex = useCallback((active) => {
    const translatedRect = active?.rect?.current?.translated;
    const initialRect = active?.rect?.current?.initial;
    const centerX = translatedRect
      ? translatedRect.left + translatedRect.width / 2
      : initialRect
        ? initialRect.left + initialRect.width / 2
        : null;

    return getColumnIndexFromX(centerX);
  }, [getColumnIndexFromX]);

  const assignCardToColumn = useCallback((cardId, columnIndex) => {
    if (!Number.isInteger(columnIndex) || columnIndex < 0) return;

    setCardColumnMap((prev) => {
      const key = String(cardId);
      if (prev[key] === columnIndex) return prev;
      return {
        ...prev,
        [key]: columnIndex,
      };
    });
  }, []);

  const getColumnCardShells = useCallback((columnIndex, excludeCardId = null) => {
    const columnElements = Array.from(
      boardMainRef.current?.querySelectorAll('.board-masonry-column') || []
    );
    const columnElement = columnElements[columnIndex];
    if (!columnElement) return [];

    const normalizedExcludeId = excludeCardId !== null ? String(excludeCardId) : null;

    return Array.from(
      columnElement.querySelectorAll('.board-card-shell[data-card-id]')
    ).filter((shellElement) => {
      const shellId = String(shellElement.dataset.cardId || '');
      if (!shellId) return false;
      if (normalizedExcludeId && shellId === normalizedExcludeId) return false;
      return true;
    });
  }, []);

  const getRenderedCardColumnIndex = useCallback((cardId) => {
    const columnElements = Array.from(
      boardMainRef.current?.querySelectorAll('.board-masonry-column') || []
    );
    if (!columnElements.length) return null;

    for (let columnIndex = 0; columnIndex < columnElements.length; columnIndex += 1) {
      const shellElements = columnElements[columnIndex].querySelectorAll(
        '.board-card-shell[data-card-id]'
      );
      for (const shellElement of shellElements) {
        if (String(shellElement.dataset.cardId) === String(cardId)) {
          return columnIndex;
        }
      }
    }

    return null;
  }, []);

  const getCardInsertTargetInColumn = useCallback(({
    activeCardId,
    targetColumnIndex,
    activeRect,
    isMovingUp,
    isMovingDown,
  }) => {
    if (
      !activeRect ||
      !Number.isInteger(targetColumnIndex) ||
      targetColumnIndex < 0
    ) {
      return null;
    }

    const shellElements = getColumnCardShells(targetColumnIndex, activeCardId);
    if (!shellElements.length) return null;

    if (isMovingUp) {
      for (const shellElement of shellElements) {
        const rect = shellElement.getBoundingClientRect();
        const intersectsByTop =
          activeRect.top >= rect.top && activeRect.top <= rect.bottom;
        if (intersectsByTop) {
          return {
            cardId: shellElement.dataset.cardId,
            insertPosition: 'before',
          };
        }
      }

      const firstShell = shellElements[0];
      if (firstShell) {
        const firstRect = firstShell.getBoundingClientRect();
        if (activeRect.top <= firstRect.top) {
          return {
            cardId: firstShell.dataset.cardId,
            insertPosition: 'before',
          };
        }
      }
    }

    if (isMovingDown) {
      for (const shellElement of shellElements) {
        const rect = shellElement.getBoundingClientRect();
        const intersectsByBottom =
          activeRect.bottom >= rect.top && activeRect.bottom <= rect.bottom;
        if (intersectsByBottom) {
          return {
            cardId: shellElement.dataset.cardId,
            insertPosition: 'after',
          };
        }
      }

      const lastShell = shellElements[shellElements.length - 1];
      if (lastShell) {
        const lastRect = lastShell.getBoundingClientRect();
        if (activeRect.bottom >= lastRect.bottom) {
          return {
            cardId: lastShell.dataset.cardId,
            insertPosition: 'after',
          };
        }
      }
    }

    return null;
  }, [getColumnCardShells]);

  useEffect(() => {
    const nextCardId = String(newCardPlacementHint?.newCardId || '');
    const anchorCardId = String(newCardPlacementHint?.anchorCardId || '');
    if (!nextCardId || !anchorCardId) return;

    setCardOrder((prev) => {
      const next = prev.filter((id) => id !== nextCardId);
      const anchorIndex = next.indexOf(anchorCardId);
      if (anchorIndex === -1) {
        next.push(nextCardId);
      } else {
        next.splice(anchorIndex + 1, 0, nextCardId);
      }
      return arraysEqual(prev, next) ? prev : next;
    });

    setCardColumnMap((prev) => {
      let anchorColumn = prev[anchorCardId];
      if (!Number.isInteger(anchorColumn) || anchorColumn < 0) {
        anchorColumn = getRenderedCardColumnIndex(anchorCardId);
      }

      if (!Number.isInteger(anchorColumn) || anchorColumn < 0) {
        return prev;
      }

      if (prev[nextCardId] === anchorColumn) {
        return prev;
      }

      return {
        ...prev,
        [nextCardId]: anchorColumn,
      };
    });
  }, [newCardPlacementHint, getRenderedCardColumnIndex]);

  const onDragStart = (event) => {
    const { active } = event;
    const dragType = active.data.current?.type;
    setActiveId(active.id);
    setActiveType(dragType);

    if (dragType === 'Item') {
      dragPreviewCardsRef.current = latestCardsRef.current;
      setActiveData(active.data.current?.item || null);
      return;
    }

    if (dragType === 'Card') {
      dragPreviewCardsRef.current = latestCardsRef.current;
      lastCardDragTopRef.current = active.rect.current?.initial?.top ?? null;
      setActiveData(active.data.current?.card || null);
      return;
    }

    setActiveData(null);
  };

  const updateCardDragPreview = useCallback((active) => {
    if (!active) return;

    const targetColumn = getDragCardTargetColumnIndex(active);
    assignCardToColumn(active.id, targetColumn);

    const activeRect = active.rect.current?.translated || active.rect.current?.initial;
    if (!activeRect) return;

    const previousTop = lastCardDragTopRef.current;
    const currentTop = activeRect.top;
    lastCardDragTopRef.current = currentTop;
    if (!Number.isFinite(previousTop)) return;

    const dragDeltaY = currentTop - previousTop;
    if (Math.abs(dragDeltaY) < 0.01) return;

    const isMovingUp = dragDeltaY < 0;
    const isMovingDown = dragDeltaY > 0;
    const insertTarget = getCardInsertTargetInColumn({
      activeCardId: active.id,
      targetColumnIndex: targetColumn,
      activeRect,
      isMovingUp,
      isMovingDown,
    });
    if (!insertTarget?.cardId) return;

    setCards((prev) => {
      const activeIndex = prev.findIndex((card) => card.id === active.id);
      const overIndex = prev.findIndex((card) => card.id === insertTarget.cardId);
      if (activeIndex === -1 || overIndex === -1) return prev;

      let targetIndex =
        insertTarget.insertPosition === 'before' ? overIndex : overIndex + 1;
      if (activeIndex < targetIndex) {
        targetIndex -= 1;
      }

      const boundedTargetIndex = Math.max(0, Math.min(prev.length - 1, targetIndex));
      if (boundedTargetIndex === activeIndex) return prev;

      return arrayMove(prev, activeIndex, boundedTargetIndex);
    });
  }, [assignCardToColumn, getCardInsertTargetInColumn, getDragCardTargetColumnIndex]);

  const onDragMove = (event) => {
    const { active } = event;
    if (active?.data?.current?.type !== 'Card') return;
    updateCardDragPreview(active);
  };

  const onDragOver = (event) => {
    const { active, over } = event;
    const activeDragType = active.data.current?.type;

    if (activeDragType === 'Card') {
      updateCardDragPreview(active);
      return;
    }

    if (!over) {
      if (activeDragType === 'Item') {
        setCards((prev) =>
          prev === dragPreviewCardsRef.current ? prev : dragPreviewCardsRef.current
        );
      }
      return;
    }

    const activeDragId = active.id;
    const overId = over.id;
    if (activeDragId === overId) return;

    const isActiveItem = active.data.current?.type === 'Item';
    const isOverItem = over.data.current?.type === 'Item';
    if (!isActiveItem) return;

    const activeContainerId = active.data.current.containerId;
    const overContainerId = isOverItem ? over.data.current.containerId : overId;
    if (!activeContainerId || !overContainerId || activeContainerId === overContainerId) {
      return;
    }

    setCards((prev) => {
      const activeContainerIndex = prev.findIndex((card) => card.id === activeContainerId);
      const overContainerIndex = prev.findIndex((card) => card.id === overContainerId);
      if (activeContainerIndex === -1 || overContainerIndex === -1) {
        return prev;
      }

      const newCards = [...prev];
      const activeItems = [...(newCards[activeContainerIndex].children || [])];
      const overItems = [...(newCards[overContainerIndex].children || [])];

      const activeItemIndex = activeItems.findIndex((item) => item.id === activeDragId);
      if (activeItemIndex === -1) return prev;
      const activeItem = activeItems[activeItemIndex];
      activeItems.splice(activeItemIndex, 1);

      const overItemIndex = isOverItem
        ? overItems.findIndex((item) => item.id === overId)
        : overItems.length;
      const insertionIndex = overItemIndex === -1 ? overItems.length : overItemIndex;
      overItems.splice(insertionIndex, 0, activeItem);

      newCards[activeContainerIndex] = {
        ...newCards[activeContainerIndex],
        children: activeItems,
      };
      newCards[overContainerIndex] = {
        ...newCards[overContainerIndex],
        children: overItems,
      };

      active.data.current.containerId = overContainerId;
      return newCards;
    });
  };

  const onDragCancel = () => {
    if (activeType === 'Item' || activeType === 'Card') {
      setCards((prev) =>
        prev === dragPreviewCardsRef.current ? prev : dragPreviewCardsRef.current
      );
    }

    setActiveId(null);
    setActiveType(null);
    setActiveData(null);
    lastCardDragTopRef.current = null;
  };

  const onDragEnd = async (event) => {
    const { active, over } = event;
    const dragType = active.data.current?.type;
    const activeDragId = active.id;

    setActiveId(null);
    setActiveType(null);
    setActiveData(null);
    lastCardDragTopRef.current = null;

    // Card dragging only affects dashboard layout. It should not mutate the
    // underlying Chrome bookmark tree.
    if (dragType === 'Card') {
      const targetColumn = getDragCardTargetColumnIndex(active);
      assignCardToColumn(activeDragId, targetColumn);

      const previewCards = latestCardsRef.current || cards;
      const allCardsForOrder =
        orderedAllFolders.length > 0 ? orderedAllFolders : previewCards;

      setCardOrder((prev) => {
        const next = mergeVisibleCardOrder({
          allCards: allCardsForOrder,
          currentOrder: prev,
          visibleCards: previewCards,
        });
        return arraysEqual(prev, next) ? prev : next;
      });
      return;
    }

    if (!over) {
      if (dragType === 'Item') {
        setCards(dragPreviewCardsRef.current || initialCards);
      }
      return;
    }
    const overId = over.id;

    if (active.data.current?.type === 'Item') {
      const containerId = active.data.current.containerId;
      const containerIndex = cards.findIndex(c => c.id === containerId);
      
      if (containerIndex !== -1) {
        const items = [...(cards[containerIndex].children || [])];
        const activeIndex = items.findIndex(i => i.id === activeDragId);
        const overIndex = items.findIndex(i => i.id === overId);

        if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
          // Internal container sorting
          const newCards = [...cards];
          newCards[containerIndex] = {
            ...newCards[containerIndex],
            children: arrayMove(items, activeIndex, overIndex)
          };
          setCards(newCards);

          // Sync to Chrome API
          await moveBookmarkAndRefresh(activeDragId, {
            parentId: containerId,
            index: overIndex,
          });
        } else if (activeIndex !== -1) {
          // Cross-container drag end: onDragOver already handled UI update, sync Chrome API here
          await moveBookmarkAndRefresh(activeDragId, {
            parentId: containerId,
            index: activeIndex,
          });
        }
      }
    }
  };

  const collisionDetectionStrategy = useCallback((args) => closestCorners(args), []);

  const dropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles: {
        active: {
          opacity: '0.4',
        },
      },
    }),
  };

  const masonryColumns = useMemo(() => {
    const columnCount = Math.max(1, effectiveColumns);
    const nextColumns = Array.from({ length: columnCount }, () => []);

    cards.forEach((card) => {
      const cardId = String(card.id);
      const assignedColumn = cardColumnMap[cardId];
      const targetColumn =
        Number.isInteger(assignedColumn) && assignedColumn < columnCount
          ? assignedColumn
          : 0;

      nextColumns[targetColumn].push(card);
    });

    return nextColumns;
  }, [cards, cardColumnMap, effectiveColumns]);

  const columnTailIdSet = useMemo(() => {
    const ids = new Set();
    masonryColumns.forEach((columnCards) => {
      const tailCard = columnCards[columnCards.length - 1];
      if (tailCard) {
        ids.add(String(tailCard.id));
      }
    });
    return ids;
  }, [masonryColumns]);

  const cardIds = cards.map(c => c.id);
  const handleItemEdit = useCallback((item, containerId) => {
    if (!item) return;

    const resolvedContainerId = containerId ? String(containerId) : String(item.parentId || '');
    setEditingBookmark({
      ...item,
      containerId: resolvedContainerId,
      parentId: item.parentId ? String(item.parentId) : resolvedContainerId,
    });
  }, []);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetectionStrategy}
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragOver={onDragOver}
      onDragCancel={onDragCancel}
      onDragEnd={onDragEnd}
    >
      <div ref={boardRef} className="board-area">
        <div ref={boardMainRef} className="board-main board-main-full">
          <SortableContext items={cardIds} strategy={rectSortingStrategy}>
            <div className="board-masonry" style={{ '--board-columns': effectiveColumns }}>
              {masonryColumns.map((columnCards, columnIndex) => (
                <div key={`column-${columnIndex}`} className="board-masonry-column">
                  {columnCards.map((card) => (
                    <SortableCard
                      key={card.id}
                      data={card}
                      onEditCard={onEditCard}
                      onEditItem={handleItemEdit}
                      onQuickAdd={onCreateFolder}
                      isColumnTail={columnTailIdSet.has(String(card.id))}
                      showIcons={showIcons}
                      selectionMode={selectionMode}
                      selectedIds={selectedIds}
                      onToggleSelection={onToggleSelection}
                    />
                  ))}
                </div>
              ))}
            </div>
          </SortableContext>
        </div>
      </div>

      <DragOverlay dropAnimation={dropAnimation}>
        {activeId ? (
          activeType === 'Card' ? (
            <Card data={activeData} isOverlay showIcons={showIcons} />
          ) : (
            <div style={{ background: 'var(--bg-card)', borderRadius: 4, boxShadow: 'var(--shadow-lg)' }}>
              <BookmarkItem data={activeData} showIcons={showIcons} />
            </div>
          )
        ) : null}
      </DragOverlay>

      <BookmarkEditDialog
        bookmark={editingBookmark}
        folders={allFolders && allFolders.length ? allFolders : cards}
        onClose={() => setEditingBookmark(null)}
        onRefresh={onRefresh}
        onBookmarkDeleted={onBookmarkDeleted}
        onBookmarkUpdated={onBookmarkUpdated}
      />
    </DndContext>
  );
}
