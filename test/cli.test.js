import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = new URL('../src/cli.js', import.meta.url).pathname;

function libraryWithOverdueLoan() {
  const dir = mkdtempSync(join(tmpdir(), 'library-'));
  writeFileSync(join(dir, 'library.json'), JSON.stringify({
    books: [{ id: 'B1', title: 'One' }],
    members: [{ id: 'M1', name: 'Dee' }],
    loans: [{ book: 'B1', member: 'M1', due: '2020-01-01', returned: null }],
  }));
  return dir;
}

const run = (dir, ...args) => execFileSync('node', [cli, ...args], { cwd: dir, encoding: 'utf8' });

describe('cli', () => {
  it('lists overdue fines in pounds', () => {
    assert.equal(run(libraryWithOverdueLoan(), 'overdue'), '2020-01-01  One  (Dee, £6.00)\n');
  });

  it('shows the fine on return in pounds', () => {
    assert.equal(run(libraryWithOverdueLoan(), 'return', 'B1'), 'Returned, fine £6.00\n');
  });
});
