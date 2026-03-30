const normalizeId = (value) => String(value);

export const sortCardsByPersistedOrder = (cards, persistedOrder = []) => {
  const orderedIds = Array.isArray(persistedOrder) ? persistedOrder.map(normalizeId) : [];
  const cardsById = new Map((cards || []).map((card) => [normalizeId(card.id), card]));
  const seen = new Set();
  const nextCards = [];

  orderedIds.forEach((id) => {
    const card = cardsById.get(id);
    if (!card || seen.has(id)) return;
    nextCards.push(card);
    seen.add(id);
  });

  (cards || []).forEach((card) => {
    const id = normalizeId(card.id);
    if (seen.has(id)) return;
    nextCards.push(card);
    seen.add(id);
  });

  return nextCards;
};

export const syncCardOrderWithCards = (cards, persistedOrder = []) => {
  const availableIds = new Set((cards || []).map((card) => normalizeId(card.id)));
  const seen = new Set();
  const nextOrder = [];

  (Array.isArray(persistedOrder) ? persistedOrder : []).forEach((id) => {
    const normalizedId = normalizeId(id);
    if (!availableIds.has(normalizedId) || seen.has(normalizedId)) return;
    nextOrder.push(normalizedId);
    seen.add(normalizedId);
  });

  (cards || []).forEach((card) => {
    const id = normalizeId(card.id);
    if (seen.has(id)) return;
    nextOrder.push(id);
    seen.add(id);
  });

  return nextOrder;
};

export const mergeVisibleCardOrder = ({
  allCards,
  currentOrder = [],
  visibleCards,
}) => {
  const orderedAllCards = sortCardsByPersistedOrder(allCards || [], currentOrder);
  const visibleOrder = syncCardOrderWithCards(visibleCards || [], []);
  const visibleIdSet = new Set(visibleOrder);
  let visibleIndex = 0;

  const mergedOrder = orderedAllCards.map((card) => {
    const id = normalizeId(card.id);
    if (!visibleIdSet.has(id)) return id;
    const nextVisibleId = visibleOrder[visibleIndex];
    visibleIndex += 1;
    return nextVisibleId;
  });

  return syncCardOrderWithCards(allCards || [], mergedOrder);
};
