# PixiJS examples

These demos use the **local dist packages** from sibling checkouts of
[FLibs](https://github.com/flashist/flibs) and
[FConsole](https://github.com/flashist/fconsole). Use Node 22.12+ or 24 and npm.

From this directory, install the two libraries once and build in dependency order.

```sh
npm --prefix ../flibs ci
npm --prefix ../fconsole ci
./build.sh
npm run dev
```

The build script recompiles the libraries and uses `npm ci` to refresh the
local package copies. Run it again after editing either library. The
`install-links` setting installs the packages together with their runtime
dependencies so all three projects share a single PixiJS runtime.

* **FLibs** loads the sprite texture, animates the school and handles taps.
* **FConsole with FLibs** adds the console and inspects an FContainer.
* **FConsole with native PixiJS objects** inspects a native Container and Sprites
  on the same FApp stage required by FConsole.

Open **DL** and hover over a sprite to see its hierarchy. Press the backtick
key to toggle the console. In DevTools, `await window.example` returns the
application, loaded asset, school and console class.

`npm test` builds the pages and uses Playwright with installed Google Chrome
to check loading, animation, pointer input, keyboard toggling and the display
list on a high-DPI canvas. Alternatively run `npx playwright install chromium`
and `BROWSER_CHANNEL=chromium npm test`. Use `npm run preview` to view the build.
