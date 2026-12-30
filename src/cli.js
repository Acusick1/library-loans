import { load, save } from './store.js';
import { lend, giveBack, renew } from './loans.js';
import { overdueLoans } from './overdue.js';
import { fineFor, pay } from './fines.js';
import { today } from './dates.js';
import { addBook, addMember, findBooks } from './catalogue.js';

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
  } else if (command === 'renew') {
    console.log(`Now due ${renew(library, bookId, on).due}`);
  } else if (command === 'overdue') {
    for (const o of overdueLoans(library, on)) {
      console.log(`${o.due}  ${o.title}  (${o.member}, ${o.fine}p)`);
    }
  } else if (command === 'pay') {
    // Only plain digits count as pence, so "1.50", "1e2" and "0x10" are refused rather than misread.
    const pence = /^-?\d+$/.test(memberId ?? '') ? Number(memberId) : Number.NaN;
    console.log(`Paid, still owes ${pay(library, bookId, pence, on)}p`);
  } else if (command === 'add-book') {
    console.log(`Added ${addBook(library, bookId).id}`);
  } else if (command === 'add-member') {
    console.log(`Added ${addMember(library, bookId).id}`);
  } else if (command === 'find') {
    for (const b of findBooks(library, bookId)) {
      console.log(`${b.id}  ${b.title}  ${b.due ? `out until ${b.due}` : 'on the shelf'}`);
    }
  } else {
    console.error('commands: loan <book> <member> | return <book> | renew <book> | pay <member> <pence> | overdue | find <text> | add-book <title> | add-member <name>');
    process.exit(2);
  }
  if (!['overdue', 'find'].includes(command)) save(FILE, library);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
