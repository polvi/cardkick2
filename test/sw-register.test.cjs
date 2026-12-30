const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

test('successful registration logs its scope without retrying', async () => {
    const messages = [];
    const retries = [];
    const basePath = '/cardkick2/';
    const registration = {
        active: {},
        installing: null,
        waiting: null,
        addEventListener() {},
    };
    const serviceWorker = {
        async getRegistration() { return null; },
        async register(script, options) {
            assert.equal(script, 'sw.js');
            assert.equal(options.scope, basePath);
            return registration;
        },
        addEventListener() {},
    };
    const context = {
        document: { readyState: 'complete' },
        navigator: { serviceWorker },
        URL,
        window: {
            isSecureContext: true,
            location: { href: `https://polvi.github.io${basePath}` },
        },
        console: {
            log: (...args) => messages.push(args),
            warn() {},
            error: (...args) => messages.push(args),
        },
        setTimeout: (callback, delay) => retries.push({ callback, delay }),
    };

    const source = fs.readFileSync(path.join(__dirname, '..', 'sw-register.js'), 'utf8');
    vm.runInNewContext(source, context);
    await new Promise((resolve) => setImmediate(resolve));

    assert.deepEqual(messages, [['ServiceWorker registration successful for:', basePath]]);
    assert.equal(retries.length, 0);
});
