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

export function pay(library, memberId, pence, on) {
  if (!Number.isInteger(pence) || pence <= 0) throw new Error('Pay a whole number of pence, more than 0');
  const member = library.members.find((m) => m.id === memberId);
  if (!member) throw new Error(`No member ${memberId}`);
  const owed = owedBy(library, memberId, on);
  if (pence > owed) throw new Error(`${memberId} only owes ${owed}p`);
  member.paid = (member.paid ?? 0) + pence;
  return owedBy(library, memberId, on);
}
