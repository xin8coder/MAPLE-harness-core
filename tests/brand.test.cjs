const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { runInNewContext } = require('node:vm')
const test = require('node:test')

const root = join(__dirname, '..')

test('web brand follows locale while retaining conversation titles and legacy interfaces', () => {
  let client
  let language = 'zh'
  const listeners = new Set()
  const disposers = []
  const locale = {
    getSnapshot: () => ({ active: language }),
    register: () => () => {},
    subscribe: callback => { listeners.add(callback); return () => listeners.delete(callback) },
  }
  const document = {
    title: 'Morning orders - MAPLE Harness',
    querySelector: () => true,
    querySelectorAll: () => [],
    createElement: () => ({ dataset: {} }),
    head: { appendChild: () => {} },
    documentElement: { style: {}, getAttribute: () => null, setAttribute: () => {} },
    body: { appendChild: () => {} },
    addEventListener: () => {},
    removeEventListener: () => {},
  }
  runInNewContext(readFileSync(join(root, 'dsh-bundle/client.js'), 'utf8'), {
    window: {
      location: { hostname: '127.0.0.1', protocol: 'https:' },
      __ModuleLoader__: { load: definition => { client = definition.factory(() => ({})) } },
    },
    document,
    MutationObserver: class { observe() {} disconnect() {} },
  })
  client.apply({
    get: name => name === 'locale' ? locale : { getTheme: () => ({ preference: 'light' }) },
    effect: (callback, label) => { if (label === 'liveopt: document brand') disposers.push(callback()) },
    on: () => {},
    inject: () => {},
    slots: { inject: () => {} },
  })
  assert.equal(document.title, 'Morning orders - MAPLE Harness')
  language = 'en'; listeners.forEach(callback => callback())
  assert.equal(document.title, 'Morning orders - MAPLE Harness')
  for (const oldBrand of ['DeepSeek Harness', 'LiveOpt Harness', 'MAPLE Harness', 'lanchou', 'lanchou \u00b7 General-purpose operations research agent', '\u6f9c\u7b79', '\u6f9c\u7b79\u00b7\u901a\u7528\u8fd0\u7b79\u667a\u80fd\u4f53']) {
    document.title = `Keep MAPLE in this request - ${oldBrand}`
    listeners.forEach(callback => callback())
    assert.equal(document.title, 'Keep MAPLE in this request - MAPLE Harness')
  }
  language = 'zh'; listeners.forEach(callback => callback())
  assert.equal(document.title, 'Keep MAPLE in this request - MAPLE Harness')
  disposers.forEach(dispose => dispose())
  assert.equal(listeners.size, 0)
})

test('application version and algorithm identity stay distinct', () => {
  const bundle = JSON.parse(readFileSync(join(root, 'dsh-bundle/package.json'), 'utf8'))
  const runtime = JSON.parse(readFileSync(join(root, 'runtime/package.json'), 'utf8'))
  const pyproject = readFileSync(join(root, 'pyproject.toml'), 'utf8')
  const init = readFileSync(join(root, 'src/liveopt_dsh/__init__.py'), 'utf8')
  assert.equal(runtime.version, bundle.version)
  assert.ok(pyproject.includes(`version = "${bundle.version}"`))
  assert.ok(init.includes(`__version__ = "${bundle.version}"`))
  const source = readFileSync(join(root, 'dsh-bundle/client.js'), 'utf8')
  assert.ok(source.includes(`const LIVEOPT_APP_VERSION = '${bundle.version}'`))
  assert.match(source, /t\('Algorithm'\).*'MAPLE'/)
})
