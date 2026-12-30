/** Reservations are kept in the order members asked, one list for every book. */
const queueFor = (library, bookId) => (library.reservations ?? []).filter((r) => r.book === bookId);

export function reserve(library, bookId, memberId, on) {
  const loan = library.loans.find((l) => l.book === bookId && !l.returned);
  if (loan?.member === memberId) throw new Error(`${memberId} already has ${bookId}`);
  if (queueFor(library, bookId).some((r) => r.member === memberId)) {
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
