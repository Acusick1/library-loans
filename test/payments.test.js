import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { pay, owedBy } from '../src/fines.js';

const ON = '2026-12-20';
// Due 2026-12-10, so by ON the fine is 10 days x 20p = 200p.
const library = () => ({
  books: [{ id: 'B1', title: 'One' }],
  members: [{ id: 'M1', name: 'Dee' }],
  loans: [{ book: 'B1', member: 'M1', due: '2026-12-10', returned: null }],
});

describe('paying fines', () => {
  it('takes the payment off what is owed and says what is left', () => {
    const lib = library();
    assert.equal(pay(lib, 'M1', 50, ON), 150);
    assert.equal(owedBy(lib, 'M1', ON), 150);
  });

  for (const bad of [0, -20, 1.5, Number.NaN]) {
    it(`refuses ${bad}p and records nothing`, () => {
      const lib = library();
      assert.throws(() => pay(lib, 'M1', bad, ON), /whole number of pence/);
      assert.equal(owedBy(lib, 'M1', ON), 200);
    });
  }

  it('refuses a member it does not know', () => {
    assert.throws(() => pay(library(), 'M9', 50, ON), /No member M9/);
  });

  it('refuses to take more than is owed', () => {
    const lib = library();
    assert.throws(() => pay(lib, 'M1', 201, ON), /only owes 200p/);
    assert.equal(owedBy(lib, 'M1', ON), 200);
  });

  it('clears the debt when paid in full', () => {
    assert.equal(pay(library(), 'M1', 200, ON), 0);
  });
});
