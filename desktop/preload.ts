import { contextBridge, webFrame } from 'electron';
import { isAllowedDesktopUrl, isAllowedExternalUrl } from './urls';

contextBridge.exposeInMainWorld('careHomeDesktop', true);

document.addEventListener('click', (event) => {
    const link = event.composedPath().find((node) => node instanceof HTMLAnchorElement);
    if (link instanceof HTMLAnchorElement && link.href
        && !isAllowedDesktopUrl(link.href, window.location.origin)
        && !isAllowedExternalUrl(link.href)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        console.warn('Blocked navigation outside the desktop toolkit.');
    }
}, true);

try {
    webFrame.insertCSS(`
        html, body { height: 100%; overflow: hidden; }
        .site-layout { height: 100dvh; min-height: 0; overflow: hidden; }
        .site-layout .site-header { display: none !important; }
        .site-layout .site-content { flex: 1 1 0; min-height: 0; min-width: 0; overflow: auto; }
        .site-layout .site-footer { flex-shrink: 0; }
        .site-layout .login-page, .site-layout .reset-password-page { min-height: 100%; box-sizing: border-box; }
        .site-layout .login-page { padding-block: 20px; }
        .site-layout .toolkit-root { height: 100%; min-height: 0; }
        .site-layout .toolkit-root .app-shell, .site-layout .toolkit-root .workspace {
            height: 100%; min-height: 0; overflow: hidden;
        }
        .site-layout .toolkit-root .workspace { min-width: 0; }
        .site-layout .toolkit-root .topbar { flex: 0 0 auto; }
        .site-layout .toolkit-root .dashboard { min-height: 0; min-width: 0; overflow: auto; }
        .site-layout .toolkit-root .sidebar { overflow-y: auto; }
    `);
} catch (error) {
    console.error('Unable to apply the desktop layout:', error);
}
