import { daysLate } from './dates.js';
import { fineFor } from './fines.js';

export function overdueLoans(library, on) {
  return library.loans
    .filter((l) => !l.returned && daysLate(l.due, on) > 0)
    .sort((a, b) => a.due.localeCompare(b.due))
    .map((l) => ({
      title: library.books.find((b) => b.id === l.book)?.title ?? l.book,
      member: library.members.find((m) => m.id === l.member)?.name ?? l.member,
      due: l.due,
      fine: fineFor(l, on),
    }));
}
