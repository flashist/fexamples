import { defineConfig } from 'vite';

export default defineConfig({
    base: './',
    // The linked libraries and the examples must share one stage and one FApp.
    resolve: { dedupe: ['@flashist/flibs', '@flashist/fcore', 'pixi.js', 'gsap'] },
    build: {
        rolldownOptions: {
            input: [
                'index.html',
                'index_fadapter_pixi.html',
                'index_fconsole_pixi-adapter.html',
                'index_fconsole_pixi-native.html'
            ]
        }
    }
});
