import { load, save } from './store.js';
import { lend, giveBack, renew } from './loans.js';
import { overdueLoans } from './overdue.js';
import { fineFor } from './fines.js';
import { today } from './dates.js';
import { addBook, addMember, findBooks } from './catalogue.js';
import { reserve, cancel, nextInQueue } from './reservations.js';

const FILE = 'library.json';
const [command, bookId, memberId] = process.argv.slice(2);
const library = load(FILE);
const on = today();

try {
  if (command === 'loan') {
    console.log(`Due back ${lend(library, bookId, memberId, on).due}`);
  } else if (command === 'return') {
    const fine = fineFor(giveBack(library, bookId, on), on);
    console.log(fine ? `Returned, fine ${fine}p` : 'Returned');
    const next = nextInQueue(library, bookId);
    if (next) console.log(`Reserved: keep it for ${next.name} (${next.id})`);
  } else if (command === 'renew') {
    console.log(`Now due ${renew(library, bookId, on).due}`);
  } else if (command === 'reserve') {
    reserve(library, bookId, memberId, on);
    console.log(`Reserved, ${library.reservations.filter((r) => r.book === bookId).length} in the queue`);
  } else if (command === 'cancel') {
    cancel(library, bookId, memberId);
    console.log('Reservation cancelled');
  } else if (command === 'overdue') {
    for (const o of overdueLoans(library, on)) {
      console.log(`${o.due}  ${o.title}  (${o.member}, ${o.fine}p)`);
    }
  } else if (command === 'add-book') {
    console.log(`Added ${addBook(library, bookId).id}`);
  } else if (command === 'add-member') {
    console.log(`Added ${addMember(library, bookId).id}`);
  } else if (command === 'find') {
    for (const b of findBooks(library, bookId)) {
      console.log(`${b.id}  ${b.title}  ${b.due ? `out until ${b.due}` : 'on the shelf'}`);
    }
  } else {
    console.error('commands: loan <book> <member> | return <book> | renew <book> | reserve <book> <member> | cancel <book> <member> | overdue | find <text> | add-book <title> | add-member <name>');
    process.exit(2);
  }
  if (!['overdue', 'find'].includes(command)) save(FILE, library);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
