#!/usr/bin/env bash
# Updates the live site on the server. Never seeds, so CMS edits are kept.
set -euo pipefail
cd "$(dirname "$0")"

COMPOSER="${COMPOSER_BIN:-$HOME/composer.phar}"

cp database/database.sqlite "database/backup-$(date +%Y%m%d-%H%M%S).sqlite"
git pull --ff-only
php "$COMPOSER" install --no-dev --optimize-autoloader --no-interaction
php artisan migrate --force
php artisan optimize
