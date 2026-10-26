#!/bin/sh
set -e

# Both steps are idempotent, so they are safe on every container start.
npm run migrate:up
npm run seed

exec "$@"
