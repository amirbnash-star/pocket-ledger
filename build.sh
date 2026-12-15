#!/bin/sh
cd "$(dirname "$0")"
{ echo '<title>Pocket Ledger</title><meta name="claude:viewport-fit-sides" content="cover"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap"><style>'; cat style.css; echo '</style><main></main><nav aria-label="Main"></nav><div id="sheet" role="dialog" aria-modal="true" hidden></div><div id="toast" role="status" hidden></div><script>{'; cat engine.js store.js app.js; echo '}</script>'; } > pocket-ledger.html
# standalone copy for a browser outside Claude: installable, works offline, font bundled so nothing loads from other sites
{ echo '<!doctype html><html lang="en" data-local><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffffff"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Pocket Ledger"><style>body{margin:0}[hidden]{display:none!important}'
  printf "@font-face{font-family:Manrope;font-style:normal;font-weight:400 800;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" "$(base64 < fonts/manrope-latin.woff2 | tr -d '\n')"
  echo '</style></head><body>'
  sed 's#<link rel="stylesheet" href="https://fonts.googleapis.com/[^>]*>##' pocket-ledger.html
  echo "<script>if('serviceWorker' in navigator&&/^https?:\$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{})</script></body></html>"; } > index.html
