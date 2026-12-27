#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
npm --prefix ../flibs run build
npm --prefix ../fconsole run deps:local
npm --prefix ../fconsole run build
npm ci
npm run build
