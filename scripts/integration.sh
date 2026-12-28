#!/usr/bin/env bash
set -euo pipefail

root=$(cd "$(dirname "$0")/../.." && pwd -P)
work=$(mktemp -d "${TMPDIR:-/tmp}/flashist-integration.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# Use the working sources, including uncommitted edits. Keep every install
# and build inside the temporary tree, even when a later test fails.
for project in fcore flibs fconsole fexamples appframework; do
    src="$root/$project"
    dest="$work/$project"
    mkdir "$dest"
    cp -R "$src"/{package.json,package-lock.json,tsconfig.json,src} "$dest/"
    for input in LICENSE .npmrc README.md gulp gulpfile.js tests scripts vitest.config.mts; do
        if [[ -e "$src/$input" ]]; then cp -R "$src/$input" "$dest/"; fi
    done
    if [[ "$project" == fexamples ]]; then
        cp -R "$src"/{images,*.html,vite.config.js,smoke.mjs} "$dest/"
    fi
done

check_project() (
    cd "$work/$1"
    local project=$1
    shift
    npm ci --prefer-offline --ignore-scripts --no-fund --no-audit
    if (( $# )); then
        # Publishable libraries must install from the registry without sibling links.
        # Validate the locked tree before testing the working copies.
        if [[ "$project" != fexamples ]]; then
            npm ls @flashist/fcore @flashist/flibs @flashist/fconsole
            npm run deps:local
        fi
        for name in "$@"; do
            diff -qr -x .DS_Store "../$name/dist" "node_modules/@flashist/$name"
        done
    fi
    npm run typecheck --if-present
    if [[ "$PWD" != */fexamples ]]; then npm run build; fi
    npm test --if-present
    npm run test:smoke --if-present
)

check_project fcore
check_project flibs fcore
check_project fconsole fcore flibs
check_project fexamples fcore flibs fconsole
check_project appframework fcore flibs fconsole
npm --prefix "$work/fexamples" run size
