import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { lend, giveBack, renew } from '../src/loans.js';
import { reserve, nextInQueue } from '../src/reservations.js';

const library = () => ({
  books: [{ id: 'B1', title: 'One' }],
  members: [{ id: 'M1', name: 'Dee' }, { id: 'M2', name: 'Lou' }, { id: 'M3', name: 'Sam' }],
  loans: [],
});

const lentToDee = () => {
  const lib = library();
  lend(lib, 'B1', 'M1', '2026-12-01');
  return lib;
};

describe('reservations', () => {
  it('queues members in the order they asked', () => {
    const lib = lentToDee();
    reserve(lib, 'B1', 'M3', '2026-12-02');
    reserve(lib, 'B1', 'M2', '2026-12-03');
    assert.equal(nextInQueue(lib, 'B1').name, 'Sam');
  });

  it('will not let a member reserve a book twice', () => {
    const lib = lentToDee();
    reserve(lib, 'B1', 'M2', '2026-12-02');
    assert.throws(() => reserve(lib, 'B1', 'M2', '2026-12-03'), /M2 has already reserved B1/);
  });

  it('will not let a member reserve a book they have', () => {
    assert.throws(() => reserve(lentToDee(), 'B1', 'M1', '2026-12-02'), /M1 already has B1/);
  });

  it('will not reserve a book that is on the shelf', () => {
    assert.throws(() => reserve(library(), 'B1', 'M2', '2026-12-02'), /B1 is on the shelf/);
  });

  it('names an unknown book or member', () => {
    const lib = lentToDee();
    assert.throws(() => reserve(lib, 'B9', 'M2', '2026-12-02'), /No book B9/);
    assert.throws(() => reserve(lib, 'B1', 'M9', '2026-12-02'), /No member M9/);
  });

  it('stops the book being renewed', () => {
    const lib = lentToDee();
    reserve(lib, 'B1', 'M2', '2026-12-02');
    assert.throws(() => renew(lib, 'B1', '2026-12-03'), /B1 is reserved/);
  });
});
