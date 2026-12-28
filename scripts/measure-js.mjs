import assert from 'node:assert/strict';
import { posix, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import config from '../vite.config.js';

// Resolve the sibling builds directly, even when installed copies are older.
const alias = Object.fromEntries(['fcore', 'flibs', 'fconsole', 'appframework'].map(name =>
    ['@flashist/' + name, resolve('..', name, 'dist')]));

async function measure(page, input = page, define = {}) {
    const { output } = await build({
        ...config, configFile: false, logLevel: 'error', define,
        resolve: { alias, dedupe: [...config.resolve.dedupe, 'eventemitter3', 'howler', 'webfontloader', 'tslib'] },
        build: { write: false, rolldownOptions: { input } }
    });
    const html = output.find(file => file.fileName === page);
    const chunks = output.filter(file => file.type === 'chunk');
    // Vite can put all three example pages' scripts into one shared chunk.
    // Start at the actual HTML script tags and count each static import once.
    const initial = new Set();
    function visit(name) {
        if (initial.has(name)) return;
        const chunk = chunks.find(file => file.fileName === name);
        assert.ok(chunk, 'Missing JS chunk ' + name);
        initial.add(name);
        chunk.imports.forEach(visit);
    }
    for (const [, path] of html.source.matchAll(/<script\b[^>]*\bsrc="([^"]+\.js)"/g)) {
        visit(posix.join(posix.dirname(page), path));
    }
    assert.ok(initial.size, 'No scripts found in ' + page);
    const startup = chunks.filter(file => initial.has(file.fileName));
    if (page === 'scripts/size/framework.html') {
        const hasConsole = file => Object.keys(file.modules).some(id =>
            id.replaceAll('\\', '/').includes('/fconsole/'));
        assert.ok(!startup.some(hasConsole), 'FConsole was included in startup JS');
        assert.equal(chunks.some(hasConsole), define.__FLASHIST_FCONSOLE__ !== 'false',
            'Unexpected FConsole chunk in framework build');
    }
    const bytes = files => files.reduce((n, file) => n + Buffer.byteLength(file.code), 0);
    return {
        initialJS: bytes(startup),
        initialGzip: startup.reduce((n, file) => n + gzipSync(file.code, { level: 9 }).length, 0),
        allJS: bytes(chunks)
    };
}

const sizes = {
    FExamples: await measure('index_fadapter_pixi.html', config.build.rolldownOptions.input),
    AppFramework: await measure('scripts/size/framework.html'),
    WithoutConsole: await measure('scripts/size/framework.html', undefined, { __FLASHIST_FCONSOLE__: 'false' }),
    BaseDataVO: await measure('scripts/size/BaseDataVO.html'),
    FContainer: await measure('scripts/size/FContainer.html'),
    Loader: await measure('scripts/size/Loader.html'),
    ArrayTools: await measure('scripts/size/array.html'),
    removeItem: await measure('scripts/size/remove-item.html')
};
console.table(sizes);
assert.ok(sizes.removeItem.initialJS < sizes.ArrayTools.initialJS,
    'Standalone removeItem should avoid the rest of the ArrayTools class');
assert.ok(sizes.WithoutConsole.allJS < sizes.AppFramework.allJS,
    'Excluding FConsole should reduce total emitted JavaScript');

// Leave room for runtime changes, but catch accidental imports of the whole renderer or audio stack.
assert.ok(sizes.BaseDataVO.allJS < 20000, 'BaseDataVO pulled in unrelated modules');
assert.ok(sizes.Loader.allJS < 45000, 'The abstract loader pulled in concrete adapters');
assert.ok(sizes.FContainer.initialJS < 175000 && sizes.FContainer.allJS < 260000, 'FContainer pulled in unrelated modules');
