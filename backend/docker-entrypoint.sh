#!/bin/sh
set -e

node ./node_modules/typeorm/cli.js -d dist/database/data-source.js migration:run
node dist/database/seeds/seed-super-admin.js || true
node dist/database/seeds/seed-crash-seeds.js || true

exec node dist/main
