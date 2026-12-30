import { addDays, daysLate } from './dates.js';
import { owedBy } from './fines.js';
import { nextInQueue, leaveQueue } from './reservations.js';

export const LOAN_DAYS = 21;
export const MAX_RENEWALS = 2;
export const MAX_BOOKS = 5;
export const BLOCK_AT = 500;

const openLoan = (library, bookId) =>
  library.loans.find((l) => l.book === bookId && !l.returned);

export function lend(library, bookId, memberId, on) {
  if (!library.books.some((b) => b.id === bookId)) throw new Error(`No book ${bookId}`);
  if (!library.members.some((m) => m.id === memberId)) throw new Error(`No member ${memberId}`);
  if (openLoan(library, bookId)) throw new Error(`${bookId} is already out`);
  const first = nextInQueue(library, bookId);
  if (first && first.id !== memberId) throw new Error(`${bookId} is reserved for ${first.id}`);

  const out = library.loans.filter((l) => l.member === memberId && !l.returned);
  if (out.length >= MAX_BOOKS) throw new Error(`${memberId} already has ${MAX_BOOKS} books out`);
  if (owedBy(library, memberId, on) >= BLOCK_AT) throw new Error(`${memberId} has fines to pay first`);

  const loan = { book: bookId, member: memberId, out: on, due: addDays(on, LOAN_DAYS), renewals: 0, returned: null };
  library.loans.push(loan);
  if (first) leaveQueue(library, bookId, memberId);
  return loan;
}

export function giveBack(library, bookId, on) {
  const loan = openLoan(library, bookId);
  if (!loan) throw new Error(`${bookId} is not out`);
  loan.returned = on;
  return loan;
}

export function renew(library, bookId, on) {
  const loan = openLoan(library, bookId);
  if (!loan) throw new Error(`${bookId} is not out`);
  if (nextInQueue(library, bookId)) throw new Error(`${bookId} is reserved, so it cannot be renewed`);
  if (loan.renewals >= MAX_RENEWALS) throw new Error('No renewals left');
  if (daysLate(loan.due, on) > 0) throw new Error('Overdue books cannot be renewed');

  loan.due = addDays(on, LOAN_DAYS);
  loan.renewals += 1;
  return loan;
}
