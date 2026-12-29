import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
let browser;
try {
    browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
    const origin = server.resolvedUrls.local[0];
    for (const file of ['index_fadapter_pixi.html', 'index_fconsole_pixi-adapter.html', 'index_fconsole_pixi-native.html']) {
        const page = await browser.newPage({ deviceScaleFactor: 2 });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.on('console', msg => {
            if (msg.type() === 'error' || msg.text().includes('Deprecation Warning')) errors.push(msg.text());
        });
        await page.goto(origin + file);
        await page.waitForFunction(() => window.example, null, { timeout: 10000 });
        const state = await page.evaluate(async () => {
            const { app, asset, school } = await window.example;
            const sprite = school.children[24];
            const before = sprite.x;
            await new Promise(resolve => app.ticker.addOnce(resolve));
            return [asset.status, asset.progress, school.children.length, sprite.x !== before];
        });
        assert.deepEqual(state, ['COMPLETE', 1, 36, true]);
        const lifecycle = await page.evaluate(async () => {
            const { app, Container, FContainer } = await window.example;
            let releases = 0;
            class View extends FContainer {
                tick() {}
                addListeners() { super.addListeners(); app.ticker.add(this.tick, this); }
                removeListeners() { app.ticker.remove(this.tick, this); super.removeListeners(); }
                onDestroy() { releases++; }
            }
            const root = new FContainer(), wrapper = new Container(), view = new View();
            const baseline = app.ticker.count;
            root.addChild(wrapper);
            wrapper.addChild(view);
            for (let i = 0; i < 10; i++) {
                app.stage.addChild(root);
                if (view.stage !== app.stage || app.ticker.count !== baseline + 1) return false;
                root.removeFromParent();
                if (view.stage || app.ticker.count !== baseline) return false;
            }
            app.stage.addChild(root);
            root.destruction();
            view.destroy();
            return releases === 1 && view.destroyed && app.ticker.count === baseline;
        });
        assert.equal(lifecycle, true, 'stage or ticker leaked across moves');
        const canvas = page.locator('canvas');
        const withConsole = file.includes('fconsole');
        if (withConsole) {
            await page.keyboard.press('Backquote');
            assert.equal(await page.evaluate(async () => (await window.example).FC.visible), false);
            await page.keyboard.press('Backquote');
            await page.evaluate(async () => {
                const { app } = await window.example;
                await new Promise(resolve => app.ticker.addOnce(() => resolve(), undefined, -100));
            });
            await canvas.click({ position: { x: 13, y: 13 } });
            assert.equal(await page.evaluate(async () => (await window.example).FC.displayListView.visible), true);
        }
        const point = await page.evaluate(async () => {
            const { school } = await window.example;
            const { x, y } = school.children[24].getGlobalPosition();
            return { x, y };
        });
        await canvas.click({ position: point });
        assert.equal(await page.locator('output').textContent(), 'Swimmer 25');
        if (withConsole) {
            await page.waitForFunction(async () => {
                const { FC } = await window.example;
                const containsLabel = node => node.visible && (node.text?.includes('Swimmer 25') || node.children.some(containsLabel));
                return containsLabel(FC.displayListView.view);
            }, null, { timeout: 3000 });
            const released = await page.evaluate(async replaceApp => {
                const { FC, app } = await window.example;
                const { view, displayListView, tooltipManager } = FC;
                const before = app.ticker.count;
                // FApp.instance can change before the owner tears down its console.
                const replacement = replaceApp ? new app.constructor() : null;
                if (replacement) await replacement.init({ width: 32, height: 32 });
                const afterHandover = app.ticker.count;
                FC.destruction();
                FC.destruction();
                replacement?.destroy();
                return [!!FC.root, view.isDisposed, displayListView.isDisposed,
                    tooltipManager.isDisposed, before - afterHandover, afterHandover - app.ticker.count, app.stage.destroyed];
            }, file.includes('native'));
            assert.deepEqual(released, [false, true, true, true, file.includes('native') ? 1 : 0, 4, false]);
            await page.keyboard.press('Backquote');
            assert.equal(await page.evaluate(async () => (await window.example).FC.visible), false);
        }
        assert.deepEqual(errors, []);
        console.log('PASS', file);
        await page.close();
    }
} finally {
    await browser?.close();
    await server.close();
}
