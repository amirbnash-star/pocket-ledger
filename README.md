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
Plain JavaScript, HTML and CSS with no framework. `engine.js` is the calculation model, `store.js` the on-device storage and `app.js` the interface. Inside Claude, the artifact runtime provides storage and Ask Claude.

## Run it
- `sh build.sh` builds `pocket-ledger.html` (for the artifact) and `index.html` (standalone)
- `node test.js` runs the calculation tests
- Open `index.html` to use it without a Claude account. Entries are saved in that browser only, so back up from Money, Settings. Ask is off
- Open `index.html#example` for the demo
- To host it, serve `index.html`, `manifest.webmanifest`, `sw.js` and `icons/` from one folder over HTTPS, on a domain of its own. People can then add it to their home screen and open it offline

## Roadmap
- [x] Artifact prototype
- [x] Standalone page that saves on the device
- [x] Installable and works offline once hosted
- [ ] Ask Claude in the standalone app (a backend calling the Claude API)
- [ ] Accounts and sync between devices
- [ ] Sharing
- [ ] Mobile app

## Author
Amirreza Nadimi Shahraki
