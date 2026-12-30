import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { lend, giveBack, renew } from '../src/loans.js';

const library = () => ({
  books: [{ id: 'B1', title: 'One' }],
  members: [{ id: 'M1', name: 'Dee' }, { id: 'M2', name: 'Lou' }],
  loans: [],
});

describe('loans', () => {
  it('is due three weeks later', () => {
    assert.equal(lend(library(), 'B1', 'M1', '2026-12-01').due, '2026-12-22');
  });

  it('will not lend a book that is out', () => {
    const lib = library();
    lend(lib, 'B1', 'M1', '2026-12-01');
    assert.throws(() => lend(lib, 'B1', 'M2', '2026-12-02'), /already out/);
  });

  it('can be lent again once returned', () => {
    const lib = library();
    lend(lib, 'B1', 'M1', '2026-12-01');
    giveBack(lib, 'B1', '2026-12-03');
    assert.ok(lend(lib, 'B1', 'M2', '2026-12-04'));
  });

  it('renews twice and no more', () => {
    const lib = library();
    lend(lib, 'B1', 'M1', '2026-12-01');
    renew(lib, 'B1', '2026-12-02');
    renew(lib, 'B1', '2026-12-03');
    assert.throws(() => renew(lib, 'B1', '2026-12-04'), /No renewals/);
  });

  it('refuses to renew when overdue', () => {
    const lib = library();
    lend(lib, 'B1', 'M1', '2026-11-01');
    assert.throws(() => renew(lib, 'B1', '2026-12-01'), /Overdue/);
  });
});
