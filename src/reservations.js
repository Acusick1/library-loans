/** Reservations are kept in the order members asked, one list for every book. */
const queueFor = (library, bookId) => (library.reservations ?? []).filter((r) => r.book === bookId);

export function reserve(library, bookId, memberId, on) {
  if (!library.books.some((b) => b.id === bookId)) throw new Error(`No book ${bookId}`);
  if (!library.members.some((m) => m.id === memberId)) throw new Error(`No member ${memberId}`);
  const loan = library.loans.find((l) => l.book === bookId && !l.returned);
  if (loan?.member === memberId) throw new Error(`${memberId} already has ${bookId}`);
  const queue = queueFor(library, bookId);
  // A returned book that is held for someone can still be queued for.
  if (!loan && queue.length === 0) throw new Error(`${bookId} is on the shelf, borrow it instead`);
  if (queue.some((r) => r.member === memberId)) {
    throw new Error(`${memberId} has already reserved ${bookId}`);
  }

  library.reservations ??= [];
  const reservation = { book: bookId, member: memberId, on };
  library.reservations.push(reservation);
  return reservation;
}

/** The member first in the queue for a book, or null. */
export function nextInQueue(library, bookId) {
  const first = queueFor(library, bookId)[0];
  return first ? library.members.find((m) => m.id === first.member) : null;
}
