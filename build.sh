#!/bin/sh
cd "$(dirname "$0")"
{ echo '<title>Pocket Ledger</title><meta name="claude:viewport-fit-sides" content="cover"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap"><style>'; cat style.css; echo '</style><main></main><nav aria-label="Main"></nav><div id="sheet" role="dialog" aria-modal="true" hidden></div><div id="toast" role="status" hidden></div><script>{'; cat engine.js store.js app.js; echo '}</script>'; } > pocket-ledger.html
# standalone copy for a browser outside Claude
{ echo '<!doctype html><html lang="en" data-local><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>'; cat pocket-ledger.html; echo '</body></html>'; } > index.html
