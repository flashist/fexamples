#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
for lib in fcore flibs fconsole; do
    npm --prefix "../$lib" ci
    if [[ "$lib" != fcore ]]; then npm --prefix "../$lib" run deps:local; fi
    npm --prefix "../$lib" run build
done
npm ci
npm run build
