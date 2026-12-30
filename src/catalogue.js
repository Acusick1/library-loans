const nextId = (prefix, width, items) => {
  const highest = items.reduce((max, item) => Math.max(max, Number(item.id.split('-')[1]) || 0), 0);
  return `${prefix}-${String(highest + 1).padStart(width, '0')}`;
};

export function addBook(library, title) {
  if (!title?.trim()) throw new Error('A book needs a title');
  const book = { id: nextId('B', 3, library.books), title: title.trim() };
  library.books.push(book);
  return book;
}

export function addMember(library, name) {
  if (!name?.trim()) throw new Error('A member needs a name');
  const member = { id: nextId('M', 2, library.members), name: name.trim() };
  library.members.push(member);
  return member;
}

/** Title search, with whether each match is on the shelf. */
export function findBooks(library, text = '') {
  const wanted = text.toLowerCase();
  return library.books
    .filter((b) => b.title.toLowerCase().includes(wanted))
    .map((b) => {
      const loan = library.loans.find((l) => l.book === b.id && !l.returned);
      return { id: b.id, title: b.title, due: loan?.due ?? null };
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}
