# Pocket Ledger

A phone-first personal finance app that shows what is safe to spend, which account will run short, and where extra money does most.

![stage](https://img.shields.io/badge/stage-prototype-yellow) ![version](https://img.shields.io/badge/version-0.1.0-blue) ![built with](https://img.shields.io/badge/built%20with-Claude%20artifacts-black)

[Live artifact](https://claude.ai/artifact/RScFWPNndoVEajNYrmnwbJ) (private unless shared)

![Desktop](docs/screenshots/home-desktop.png)

| Today | Cover | Debt |
|---|---|---|
| ![Today](docs/screenshots/today-mobile.png) | ![Cover](docs/screenshots/cover-mobile.png) | ![Debt](docs/screenshots/debt-mobile.png) |

Screenshots use invented example data.

## Why
Bank apps show what has happened. This one works out what happens next.

## How it works
Every screen reads the same dated payment flows, worked out from accounts, bills, income, repayments and average spending. Bills and income keep an append-only change history. Payment dates follow England and Wales bank holidays. It is not financial advice.

## Tech
Plain JavaScript, HTML and CSS with no framework. `engine.js` is the calculation model and `app.js` the interface. The artifact runtime provides storage and Ask Claude.

## Run it
- `sh build.sh` builds `pocket-ledger.html` (for the artifact) and `index.html` (standalone)
- `node test.js` runs the calculation tests
- Open `index.html#example` for the demo. Outside Claude, nothing is saved and Ask is off.

## Roadmap
- [x] Artifact prototype
- [ ] Standalone web app (a backend calling the Claude API)
- [ ] Accounts and saves
- [ ] Sharing
- [ ] Mobile app

## Author
Amirreza Nadimi Shahraki
