# library-loans

Loans, renewals and fines for the village library.

## Running

    node src/cli.js loan B-014 M-07
    node src/cli.js return B-014
    node src/cli.js renew B-014
    node src/cli.js reserve B-014 M-07
    node src/cli.js cancel B-014 M-07
    node src/cli.js overdue
    node src/cli.js find salt
    node src/cli.js add-book "A Year of Hedges"
    node src/cli.js add-member "Sam Reed"

Data is kept in `library.json` in the current folder (books, members, loans, reservations).

## Rules

- Loans run for 21 days, and can be renewed twice.
- Fines are 20p a day, capped at £6 per loan.
- A member can have 5 books out, and can't borrow while owing £5 or more.
- A book that's out can be reserved. Members queue in the order they asked, and can't reserve a book twice or one they already have.
- A reserved book can't be renewed. When it comes back, only the first member in the queue can borrow it, and borrowing it takes them off the queue.

## Tests

    npm test
