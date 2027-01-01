# CIN and LLPIN Checker

Live app: [sarthakvikram123.github.io/cin-checker](https://sarthakvikram123.github.io/cin-checker/)

Paste one CIN or LLPIN per line to check its format. The app shows valid and invalid counts, warning counts, decoded fields, errors, and duplicate lines. Use the filters to view all results, invalid results, or results with warnings. It skips blank lines and includes a sample set.

## Run tests

With Node.js installed, run from this directory:

```sh
node parser.test.js
```

## How it fits together

- `index.html` provides the page structure and loads `parser.js` followed by `app.js`.
- `app.js` reads the pasted lines, calls `parseIdentifier` for each, then builds the results, summaries, duplicate marks, and filters.
- `parser.js` is the shared format parser. It runs in the browser and exports the same function for Node tests.
- `style.css` styles the responsive page and result cards.

## Decisions and limits

Input is trimmed and uppercased before checking. CIN years must be from 1850 through the current year; industry codes are not checked against a NIC list. A listed CIN with PTC and a `000000` registration number receive warnings. Duplicate detection compares trimmed, uppercased lines. ROC codes are not checked against incorporation years because an office move can keep the old year.

This checks format only; it does not verify whether an entity exists or whether its details are official. Most code and name lists used here come from non-MCA sources, and some entries are unconfirmed in `SPEC.md`.
