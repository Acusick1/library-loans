import { daysLate } from './dates.js';

export const DAILY_FINE = 20;
export const FINE_CAP = 600;

export function fineFor(loan, on) {
  const end = loan.returned ?? on;
  return Math.min(daysLate(loan.due, end) * DAILY_FINE, FINE_CAP);
}

export function owedBy(library, memberId, on) {
  const fines = library.loans
    .filter((l) => l.member === memberId)
    .reduce((sum, l) => sum + fineFor(l, on), 0);
  const paid = library.members.find((m) => m.id === memberId)?.paid ?? 0;
  return Math.max(0, fines - paid);
}

export function formatPounds(pence) {
  return `£${Math.floor(pence / 100)}.${String(pence % 100).padStart(2, '0')}`;
}
