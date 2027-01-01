import path from 'node:path';
import { app, BrowserWindow, dialog, shell } from 'electron';
import squirrelStartup from 'electron-squirrel-startup';
import { createRecoveryUrl, isAllowedDesktopUrl, isAllowedExternalUrl, validateSiteUrl } from './urls';

declare const DESKTOP_APP_URL: string;

let mainWindow: BrowserWindow | undefined;
let siteUrl: string;
let pendingLink: string | undefined;

function loadPage(window: BrowserWindow, url: string) {
    void window.loadURL(url).catch((error) => {
        if (!window.isDestroyed() && error.code !== 'ERR_ABORTED') {
            console.error('Unable to load the desktop website:', error.code || 'unknown error');
            dialog.showErrorBox('Unable to load the website', 'Check your connection and try again.');
        }
    });
}

function openExternal(url: string) {
    if (!isAllowedExternalUrl(url)) {
        console.warn('Blocked navigation outside the desktop toolkit.');
        return;
    }
    void shell.openExternal(url).catch(() => {
        console.error('Unable to open the external link.');
        dialog.showErrorBox('Unable to open the link', 'Please try again.');
    });
}

function createWindow(url: string) {
    let lastAllowedUrl = url;
    const window = new BrowserWindow({
        width: 1280,
        height: 720,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
        },
    });

    window.webContents.on('will-navigate', (event) => {
        if (!isAllowedDesktopUrl(event.url, siteUrl)) {
            event.preventDefault();
            openExternal(event.url);
        }
    });
    window.webContents.on('will-redirect', (event) => {
        if (!isAllowedDesktopUrl(event.url, siteUrl)) {
            event.preventDefault();
            console.warn('Blocked navigation outside the desktop toolkit.');
        }
    });
    window.webContents.on('did-navigate-in-page', (_event, target, isMainFrame) => {
        if (!isMainFrame) return;
        if (isAllowedDesktopUrl(target, siteUrl)) {
            lastAllowedUrl = target;
        } else {
            console.warn('Blocked navigation outside the desktop toolkit.');
            loadPage(window, lastAllowedUrl);
        }
    });
    window.webContents.on('did-navigate', (_event, target) => {
        if (isAllowedDesktopUrl(target, siteUrl)) lastAllowedUrl = target;
    });
    window.webContents.setWindowOpenHandler(({ url: target }) => {
        openExternal(target);
        return { action: 'deny' };
    });
    window.on('closed', () => {
        if (mainWindow === window) mainWindow = undefined;
    });

    mainWindow = window;
    loadPage(window, url);
}

function handleDeepLink(value: string) {
    if (!siteUrl) {
        pendingLink = value;
        return;
    }

    const target = createRecoveryUrl(value, siteUrl);
    if (!target) {
        console.error('Ignoring an invalid desktop recovery link.');
        return;
    }

    if (!mainWindow || mainWindow.isDestroyed()) {
        createWindow(target);
    } else {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
        loadPage(mainWindow, target);
    }
}

app.on('open-url', (event, url) => {
    event.preventDefault();
    handleDeepLink(url);
});

if (squirrelStartup || !app.requestSingleInstanceLock()) {
    app.quit();
} else {
    app.on('second-instance', (_event, argv) => {
        const link = argv.find((arg) => arg.toLowerCase().startsWith('longcreekhaven:'));
        if (link) {
            handleDeepLink(link);
        } else if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });

    void app.whenReady().then(() => {
        const configuredUrl = app.isPackaged
            ? DESKTOP_APP_URL
            : process.env.ELECTRON_DEV_URL || 'http://localhost:3000';
        siteUrl = validateSiteUrl(configuredUrl, !app.isPackaged);

        if (app.isPackaged && process.platform === 'win32') {
            if (!app.setAsDefaultProtocolClient('longcreekhaven')) {
                throw new Error('Could not register the desktop recovery protocol.');
            }
        } else if (!app.isPackaged && process.env.ELECTRON_REGISTER_PROTOCOL === '1') {
            if (process.platform !== 'win32') {
                throw new Error('Use an installed desktop build to test recovery on macOS or Linux.');
            }
            const registered = app.setAsDefaultProtocolClient(
                'longcreekhaven', process.execPath, [path.resolve(process.argv[1])],
            );
            if (!registered) {
                throw new Error('Could not register the desktop recovery protocol.');
            }
        }

        const initialLink = pendingLink
            || process.argv.find((arg) => arg.toLowerCase().startsWith('longcreekhaven:'));
        const initialTarget = initialLink && createRecoveryUrl(initialLink, siteUrl);
        if (initialLink && !initialTarget) console.error('Ignoring an invalid desktop recovery link.');
        pendingLink = undefined;
        const loginUrl = new URL('/login', siteUrl).href;
        createWindow(initialTarget || loginUrl);

        app.on('activate', () => {
            if (BrowserWindow.getAllWindows().length === 0) createWindow(loginUrl);
        });
    }).catch((error) => {
        console.error('Unable to start the desktop app:', error.message);
        dialog.showErrorBox('Unable to start the desktop app', error.message);
        app.quit();
    });

    app.on('window-all-closed', () => {
        if (process.platform !== 'darwin') app.quit();
    });
}
