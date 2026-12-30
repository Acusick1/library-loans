# library-loans

Loans, renewals and fines for the village library.

## Running

    node src/cli.js loan B-014 M-07
    node src/cli.js return B-014
    node src/cli.js renew B-014
    node src/cli.js pay M-07 140
    node src/cli.js overdue
    node src/cli.js find salt
    node src/cli.js add-book "A Year of Hedges"
    node src/cli.js add-member "Sam Reed"

Data is kept in `library.json` in the current folder (books, members, loans).

## Rules

- Loans run for 21 days, and can be renewed twice.
- Fines are 20p a day, capped at £6 per loan.
- Fines are paid in pence (`pay M-07 140` is £1.40), and never more than is owed.
- A member can have 5 books out, and can't borrow while owing £5 or more.

## Tests

    npm test
