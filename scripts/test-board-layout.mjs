import assert from 'node:assert/strict';

import {
  mergeVisibleCardOrder,
  sortCardsByPersistedOrder,
  syncCardOrderWithCards,
} from '../src/lib/boardLayout.js';

const createCard = (id) => ({ id: String(id), title: `Card ${id}` });

const cards = [createCard('a'), createCard('b'), createCard('c'), createCard('d')];

assert.deepEqual(
  sortCardsByPersistedOrder(cards, ['c', 'a']),
  [cards[2], cards[0], cards[1], cards[3]],
  'persisted order should be applied before appending unknown cards'
);

assert.deepEqual(
  syncCardOrderWithCards(cards, ['b', 'a', 'z']),
  ['b', 'a', 'c', 'd'],
  'sync should drop missing ids and append newly discovered cards'
);

assert.deepEqual(
  mergeVisibleCardOrder({
    allCards: cards,
    currentOrder: ['a', 'b', 'c', 'd'],
    visibleCards: [cards[3], cards[0], cards[2]],
  }),
  ['d', 'b', 'a', 'c'],
  'visible card reordering should preserve hidden card positions while updating visible order'
);

console.log('board layout tests passed');
