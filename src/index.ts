import { Container, Sprite, Texture, VERSION } from 'pixi.js';
import { FApp, FContainer, FLabel, PixiImageLoadItem } from '@flashist/flibs';
import { FC } from '@flashist/fconsole';
import imageUrl from '../images/tinyMaggot.png';

const mode = document.body.dataset.mode;
const status = document.querySelector('output')!;
const mount = document.querySelector('main')!;

async function start() {
    const app = new FApp();
    await app.init({
        width: 800, height: 480, background: 0x101e2c,
        resolution: Math.min(devicePixelRatio, 2), autoDensity: true,
        preference: 'webgl', antialias: true
    });
    app.stage.label = 'Stage';
    app.stage.eventMode = 'static';
    app.stage.hitArea = app.screen;
    mount.prepend(app.canvas);

    const asset = new PixiImageLoadItem<Texture>({ id: 'swimmer', src: imageUrl });
    await asset.start();
    const school = mode === 'native' ? new Container() : new FContainer();
    school.label = 'School';
    school.position.set(400, 240);
    app.stage.addChild(school);

    const swimmers = Array.from({ length: 36 }, (_, i) => {
        const sprite = new Sprite(asset.data);
        sprite.label = 'Swimmer ' + (i + 1);
        sprite.anchor.set(0.5);
        sprite.tint = [0x78e5da, 0xffbb72, 0xa2acf9][i % 3];
        sprite.eventMode = 'static';
        sprite.cursor = 'pointer';
        sprite.on('pointertap', () => {
            sprite.tint = sprite.tint === 0xffffff ? 0x78e5da : 0xffffff;
            status.textContent = sprite.label;
        });
        school.addChild(sprite);
        return sprite;
    });

    if (mode !== 'native') {
        const caption = new FLabel({ nativeTextStyle: { fontSize: 15, fill: 0xb1c8da } });
        caption.text = 'FLibs  /  ' + swimmers.length + ' sprites';
        caption.position.set(16, 440);
        app.stage.addChild(caption);
    }

    let time = 0;
    app.ticker.add(ticker => {
        time += ticker.deltaMS / 1000;
        swimmers.forEach((sprite, i) => {
            const phase = time * 0.45 + i;
            sprite.position.set((i % 9 - 4) * 82 + Math.sin(phase) * 18,
                (Math.floor(i / 9) - 1.5) * 92 + Math.cos(phase) * 16);
            sprite.rotation = Math.sin(phase) * 0.55;
            sprite.scale.set(0.75, 0.75 + Math.sin(phase * 6) * 0.08);
        });
    });

    if (mode !== 'flibs') {
        FC.startInit(app.stage);
        FC.visible = true;
    }
    status.textContent = 'PixiJS ' + VERSION;
    return { app, asset, school, FC, Container, FContainer };
}

const ready = start();
// Inspect the running scene in DevTools with `await window.example`.
Object.assign(window, { example: ready });
ready.catch(error => {
    status.textContent = 'Could not start the demo';
    console.error(error);
});
