import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { addBook, addMember, findBooks } from '../src/catalogue.js';

describe('catalogue', () => {
  it('numbers new books and members after the highest so far', () => {
    const lib = { books: [{ id: 'B-022', title: 'x' }], members: [], loans: [] };
    assert.equal(addBook(lib, 'Hedges').id, 'B-023');
    assert.equal(addMember(lib, 'Sam').id, 'M-01');
  });

  it('finds by part of a title and shows when it is out', () => {
    const lib = {
      books: [{ id: 'B1', title: 'The Salt Road' }],
      loans: [{ book: 'B1', due: '2026-12-22', returned: null }],
    };
    assert.deepEqual(findBooks(lib, 'salt'), [{ id: 'B1', title: 'The Salt Road', due: '2026-12-22' }]);
  });
});
