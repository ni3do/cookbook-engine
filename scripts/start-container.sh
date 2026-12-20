#!/bin/sh
set -eu
node scripts/migrate.js
exec node ./dist/server/entry.mjs
