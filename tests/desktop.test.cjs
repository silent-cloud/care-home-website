const test = require('node:test');
const assert = require('node:assert/strict');
const { createRecoveryUrl, isAllowedDesktopUrl, isAllowedExternalUrl, validateSiteUrl } = require('../desktop/urls.ts');
const viteMainConfig = require('../vite.main.config.ts').default;

test('requires a valid packaged origin without requiring one in development', () => {
    const previous = process.env.ELECTRON_APP_URL;
    try {
        delete process.env.ELECTRON_APP_URL;
        assert.equal(viteMainConfig({ command: 'serve', mode: 'development' }).define.DESKTOP_APP_URL, '""');
        assert.throws(() => viteMainConfig({ command: 'build', mode: 'production' }));
        process.env.ELECTRON_APP_URL = 'https://care.example/';
        assert.equal(viteMainConfig({ command: 'build', mode: 'production' }).define.DESKTOP_APP_URL, '"https://care.example"');
        process.env.ELECTRON_APP_URL = 'http://care.example';
        assert.throws(() => viteMainConfig({ command: 'build', mode: 'production' }));
    } finally {
        if (previous === undefined) delete process.env.ELECTRON_APP_URL;
        else process.env.ELECTRON_APP_URL = previous;
    }
});

test('requires a secure, origin-only production website URL', () => {
    assert.equal(validateSiteUrl('https://care.example/', false), 'https://care.example');
    for (const value of [undefined, 'http://care.example', 'https://care.example/path', 'https://user:pass@care.example', 'https://care.example/?next=x']) {
        assert.throws(() => validateSiteUrl(value, false));
    }
    assert.equal(validateSiteUrl('http://localhost:3000', true), 'http://localhost:3000');
    assert.throws(() => validateSiteUrl('http://other.example', true));
});

test('sends a recovery code only to the configured site', () => {
    assert.equal(
        createRecoveryUrl('longcreekhaven://auth/callback?code=abc&sb_flow_id=flow', 'https://care.example'),
        'https://care.example/reset-password?code=abc&sb_flow_id=flow',
    );
    assert.equal(
        createRecoveryUrl('longcreekhaven://auth/callback?error=expired&error_code=expired', 'https://care.example'),
        'https://care.example/reset-password?error=expired&error_code=expired',
    );
});

test('rejects malformed or untrusted recovery links', () => {
    const invalid = [
        'https://auth/callback?code=abc',
        'longcreekhaven://other/callback?code=abc',
        'longcreekhaven://auth/other?code=abc',
        'longcreekhaven://user@auth/callback?code=abc',
        'longcreekhaven://auth/callback?code=abc&next=https%3A%2F%2Fevil.example',
        'longcreekhaven://auth/callback?code=abc&code=def',
        'longcreekhaven://auth/callback?code=abc&error=expired',
        'longcreekhaven://auth/callback?sb_flow_id=flow',
        'longcreekhaven://auth/callback?code=abc#fragment',
    ];
    for (const value of invalid) {
        assert.equal(createRecoveryUrl(value, 'https://care.example'), null);
    }
});

test('allows toolkit and authentication pages only on the configured origin', () => {
    const origin = 'https://care.example';
    for (const path of ['/toolkit', '/toolkit/', '/toolkit/residents/123?tab=care', '/login', '/forgot-password', '/reset-password', '/auth/callback', '/auth/desktop-callback']) {
        assert.equal(isAllowedDesktopUrl(origin + path, origin), true, path);
    }
    for (const url of [
        origin, origin + '/services', origin + '/toolkit-extra', origin + '/toolkit/../about',
        'https://other.example/toolkit', 'https://user@care.example/toolkit', 'invalid',
    ]) {
        assert.equal(isAllowedDesktopUrl(url, origin), false, url);
    }
});

test('allows only contact links outside the app', () => {
    for (const value of ['mailto:test@example.com', 'tel:+15551234567']) {
        assert.equal(isAllowedExternalUrl(value), true);
    }
    for (const value of ['https://example.com', 'file:///secret', 'javascript:alert(1)', 'http://example.com', 'longcreekhaven://auth/callback']) {
        assert.equal(isAllowedExternalUrl(value), false);
    }
});
