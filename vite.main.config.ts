import { defineConfig } from 'vite';
import { validateSiteUrl } from './desktop/urls';

export default defineConfig(({ command }) => ({
    css: { postcss: { plugins: [] } },
    define: {
        DESKTOP_APP_URL: JSON.stringify(
            command === 'build' ? validateSiteUrl(process.env.ELECTRON_APP_URL, false) : '',
        ),
    },
}));
