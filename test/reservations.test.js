import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { lend, giveBack, renew } from '../src/loans.js';
import { reserve, cancelReservation, nextInQueue } from '../src/reservations.js';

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
    assert.equal(reserve(lib, 'B1', 'M3', '2026-12-02'), 1);
    assert.equal(reserve(lib, 'B1', 'M2', '2026-12-03'), 2);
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

  it('holds a returned book for the first in the queue', () => {
    const lib = lentToDee();
    reserve(lib, 'B1', 'M3', '2026-12-02');
    reserve(lib, 'B1', 'M2', '2026-12-03');
    giveBack(lib, 'B1', '2026-12-04');
    assert.throws(() => lend(lib, 'B1', 'M2', '2026-12-04'), /B1 is reserved for M3/);
    assert.throws(() => lend(lib, 'B1', 'M1', '2026-12-04'), /B1 is reserved for M3/);
    assert.ok(lend(lib, 'B1', 'M3', '2026-12-05'));
  });

  it('takes a member off the queue when they borrow the book', () => {
    const lib = lentToDee();
    reserve(lib, 'B1', 'M3', '2026-12-02');
    reserve(lib, 'B1', 'M2', '2026-12-03');
    giveBack(lib, 'B1', '2026-12-04');
    lend(lib, 'B1', 'M3', '2026-12-05');
    assert.equal(nextInQueue(lib, 'B1').name, 'Lou');
  });

  it('cancels a reservation, and lets the next member move up', () => {
    const lib = lentToDee();
    reserve(lib, 'B1', 'M3', '2026-12-02');
    reserve(lib, 'B1', 'M2', '2026-12-03');
    cancelReservation(lib, 'B1', 'M3');
    assert.equal(nextInQueue(lib, 'B1').name, 'Lou');
    assert.throws(() => cancelReservation(lib, 'B1', 'M3'), /M3 has not reserved B1/);
  });

  it('lets members queue for a returned book that is being held', () => {
    const lib = lentToDee();
    reserve(lib, 'B1', 'M3', '2026-12-02');
    giveBack(lib, 'B1', '2026-12-04');
    assert.equal(reserve(lib, 'B1', 'M1', '2026-12-05'), 2);
  });

  it('passes the hold on when the member it is held for cancels', () => {
    const lib = lentToDee();
    reserve(lib, 'B1', 'M3', '2026-12-02');
    reserve(lib, 'B1', 'M2', '2026-12-03');
    giveBack(lib, 'B1', '2026-12-04');
    cancelReservation(lib, 'B1', 'M3');
    assert.throws(() => lend(lib, 'B1', 'M1', '2026-12-05'), /B1 is reserved for M2/);
    assert.ok(lend(lib, 'B1', 'M2', '2026-12-05'));
  });
});
