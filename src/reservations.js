/** Reservations are kept in the order members asked, one list for every book. */
const queueFor = (library, bookId) => (library.reservations ?? []).filter((r) => r.book === bookId);

/** Adds a member to the end of a book's queue, and returns their place in it (1 is next). */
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
  library.reservations.push({ book: bookId, member: memberId, on });
  return queue.length + 1;
}

/** The member record ({ id, name }) of whoever is first in a book's queue, or null if nobody is. */
export function nextInQueue(library, bookId) {
  const first = queueFor(library, bookId)[0];
  return first ? library.members.find((m) => m.id === first.member) ?? null : null;
}

/** Takes a member off a book's queue. Says whether they were on it. */
export function leaveQueue(library, bookId, memberId) {
  const at = (library.reservations ?? []).findIndex((r) => r.book === bookId && r.member === memberId);
  if (at === -1) return false;
  library.reservations.splice(at, 1);
  return true;
}

export function cancelReservation(library, bookId, memberId) {
  if (!leaveQueue(library, bookId, memberId)) throw new Error(`${memberId} has not reserved ${bookId}`);
}
