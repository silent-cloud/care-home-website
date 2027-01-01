const protocol = 'longcreekhaven:';
const recoveryParameters = ['code', 'sb_flow_id', 'error', 'error_code', 'error_description'];
const authenticationPaths = ['/login', '/forgot-password', '/reset-password', '/auth/callback', '/auth/desktop-callback'];

export function validateSiteUrl(value: string | undefined, allowLocalHttp: boolean): string {
    if (!value) {
        throw new Error('Set ELECTRON_APP_URL to the deployed HTTPS website URL.');
    }

    let url;
    try {
        url = new URL(value);
    } catch {
        throw new Error('The desktop website URL must be a valid origin.');
    }

    const localHttp = allowLocalHttp && url.protocol === 'http:'
        && (url.hostname === 'localhost' || url.hostname === '127.0.0.1');
    if ((!localHttp && url.protocol !== 'https:')
        || url.username || url.password || url.pathname !== '/'
        || url.search || url.hash) {
        throw new Error('The desktop website URL must be an HTTPS origin without a path, query, or credentials.');
    }

    return url.origin;
}

export function createRecoveryUrl(value: unknown, siteUrl: string): string | null {
    if (typeof value !== 'string' || value.length > 4096) return null;

    let url;
    try {
        url = new URL(value);
    } catch {
        return null;
    }

    if (url.protocol !== protocol || url.hostname !== 'auth'
        || url.pathname !== '/callback' || url.username || url.password
        || url.port || url.hash) {
        return null;
    }

    for (const key of url.searchParams.keys()) {
        if (!recoveryParameters.includes(key) || url.searchParams.getAll(key).length !== 1) {
            return null;
        }
    }

    const code = url.searchParams.get('code');
    const error = url.searchParams.get('error');
    if ((!code && !error) || (code && error)) return null;

    const target = new URL('/reset-password', siteUrl);
    target.search = url.search;
    return target.href;
}

export function isAllowedDesktopUrl(value: unknown, siteUrl: string): boolean {
    if (typeof value !== 'string' || value.length > 4096) return false;
    try {
        const url = new URL(value);
        const pathname = url.pathname.endsWith('/') && url.pathname !== '/'
            ? url.pathname.slice(0, -1)
            : url.pathname;
        return url.origin === siteUrl && !url.username && !url.password
            && (pathname === '/toolkit' || pathname.startsWith('/toolkit/')
                || authenticationPaths.includes(pathname));
    } catch {
        return false;
    }
}

export function isAllowedExternalUrl(value: unknown): boolean {
    if (typeof value !== 'string' || value.length > 4096) return false;
    try {
        const url = new URL(value);
        return ['mailto:', 'tel:'].includes(url.protocol);
    } catch {
        return false;
    }
}

