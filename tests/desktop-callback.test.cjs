const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const { NextRequest } = require('next/server');

const filename = path.resolve('src', 'app', 'auth', 'desktop-callback', 'route.ts');
const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const loaded = new Module(filename, module);
loaded.filename = filename;
loaded.paths = Module._nodeModulePaths(path.dirname(filename));
loaded._compile(code, filename);
const { GET } = loaded.exports;

test('forwards a PKCE recovery code and flow identifier to the desktop app', () => {
    const response = GET(new NextRequest('https://care.example/auth/desktop-callback?code=abc&sb_flow_id=flow'));
    assert.equal(response.status, 303);
    assert.equal(response.headers.get('location'), 'longcreekhaven://auth/callback?code=abc&sb_flow_id=flow');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
});

test('rejects invalid recovery callback parameters', () => {
    for (const query of ['', '?code=abc&next=https://evil.example', '?code=abc&code=def', '?code=abc&error=expired']) {
        const response = GET(new NextRequest(`https://care.example/auth/desktop-callback${query}`));
        assert.equal(response.status, 400);
        assert.equal(response.headers.get('location'), null);
    }
});
