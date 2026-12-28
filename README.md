# PixiJS examples

These demos use the **local dist packages** from sibling checkouts of
[FCore](https://github.com/flashist/fcore), [FLibs](https://github.com/flashist/flibs) and
[FConsole](https://github.com/flashist/fconsole). Use Node 22.12+ or 24 and npm.

From this directory, build the three libraries in dependency order.

```sh
./build.sh
npm run dev
```

The build script recompiles the libraries and uses `npm ci` to refresh the
local package copies. Run it again after editing any library. The
`install-links` setting installs the packages together with their runtime
dependencies so the projects share a single PixiJS runtime.

* **FLibs** loads the sprite texture, animates the school and handles taps.
* **FConsole with FLibs** adds the console and inspects an FContainer.
* **FConsole with native PixiJS objects** inspects a native Container and Sprites
  on the same FApp stage required by FConsole.

Open **DL** and hover over a sprite to see its hierarchy. Press the backtick
key to toggle the console. In DevTools, `await window.example` returns the
application, loaded asset, school and console class.

`npm test` builds the pages and uses Playwright with installed Google Chrome
to check loading, animation, pointer input, keyboard toggling and the display
list on a high-DPI canvas. Both console demos check teardown. The native
demo also replaces the active app. Alternatively run `npx playwright install chromium`
and `BROWSER_CHANNEL=chromium npm test`. Use `npm run preview` to view the build.

## Integration across all five projects

Keep the five checkouts side by side and run `npm run test:integration`
from this directory with Bash, npm and Google Chrome installed. Use
`BROWSER_CHANNEL=chromium` for Playwright's bundled browser if installed.

The runner copies the current sources, including uncommitted edits, into
a temporary directory. It installs locked dependencies there, then builds
FCore, FLibs and FConsole in order. It checks each library's registry dependency
tree before running `npm run deps:local` in the temporary copy. FExamples
uses explicit file dependencies. The runner compares each installed copy
to its sibling build before executing the examples and AppFramework tests,
including browser startup failures. It deletes the temporary tree on exit and leaves all five
checkouts' installed dependencies, lockfiles and build outputs untouched.

## Production JavaScript size

`npm run test:integration` ends with a size report. For a quicker repeat
run `npm run size` after rebuilding changed siblings. This reads the local
`dist` directories and runs Vite in memory. Sizes are in bytes.

- `initialJS` counts the HTML entry scripts and their static imports once.
- `initialGzip` sums the same files compressed separately at gzip level 9.
- `allJS` includes every JavaScript chunk, including optional and lazy chunks.

FExamples measures the entry shared by the three demos. The AppFramework
fixture uses a minimal preloader page with debugging off. WithoutConsole
builds the same fixture with `__FLASHIST_FCONSOLE__` set to false. ArrayTools
and removeItem compare the class and named imports for one operation.
The checks reject an eager console import or a console chunk in the excluded
build. Browser-specific dynamic imports can add to actual startup traffic.

The BaseDataVO, Loader and FContainer fixtures measure named imports from
FLibs. The size checks guard against accidentally pulling rendering, audio
or font adapters into apps that only use data objects or abstract queues.
