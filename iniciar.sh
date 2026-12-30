#!/usr/bin/env bash
set -e
cd "$(dirname "$0")/backend"
if [ ! -f vendor/autoload.php ]; then composer install --no-dev --prefer-dist; fi
echo 'Florir em http://127.0.0.1:8765'
exec php -S 127.0.0.1:8765 -t public
