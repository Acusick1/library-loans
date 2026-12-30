import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fineFor, owedBy, formatPounds } from '../src/fines.js';
import { overdueLoans } from '../src/overdue.js';

const loan = { book: 'B1', member: 'M1', due: '2026-12-10', returned: null };

describe('fines', () => {
  it('charges by the day', () => {
    assert.equal(fineFor(loan, '2026-12-13'), 60);
  });

  it('is capped', () => {
    assert.equal(fineFor(loan, '2027-06-01'), 600);
  });

  it('takes off what has been paid', () => {
    const lib = { loans: [loan], members: [{ id: 'M1', paid: 40 }] };
    assert.equal(owedBy(lib, 'M1', '2026-12-13'), 20);
  });

  it('lists overdue books', () => {
    const lib = { loans: [loan], books: [{ id: 'B1', title: 'One' }], members: [] };
    assert.deepEqual(overdueLoans(lib, '2026-12-11'), [{ title: 'One', member: 'M1', due: '2026-12-10', fine: 20 }]);
  });

  it('shows amounts in pounds', () => {
    assert.equal(formatPounds(140), '£1.40');
    assert.equal(formatPounds(20), '£0.20');
    assert.equal(formatPounds(5), '£0.05');
    assert.equal(formatPounds(600), '£6.00');
  });
});
