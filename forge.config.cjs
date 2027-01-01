module.exports = {
    packagerConfig: {
        asar: true,
        appBundleId: 'com.longcreekhaven.desktop',
        protocols: [{ name: 'Long Creek Haven recovery', schemes: ['longcreekhaven'] }],
    },
    makers: [
        {
            name: '@electron-forge/maker-squirrel',
            config: {
                name: 'LongCreekHaven',
                authors: 'Long Creek Haven',
                description: 'Long Creek Haven desktop app',
            },
        },
        { name: '@electron-forge/maker-dmg' },
        { name: '@electron-forge/maker-zip', platforms: ['linux'] },
    ],
    plugins: [{
        name: '@electron-forge/plugin-vite',
        config: {
            build: [
                { entry: 'desktop/main.ts', config: 'vite.main.config.ts', target: 'main' },
                { entry: 'desktop/preload.ts', config: 'vite.preload.config.ts', target: 'preload' },
            ],
            renderer: [],
        },
    }],
};
