const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync('_includes/scripts/theme.js', 'utf8');

function browser({ saved = null, legacy = null, dark = false, blocked = false } = {}) {
  const events = {};
  const windowEvents = {};
  const attributes = {};
  const controls = [{
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    getAttribute(name) { return this.attributes[name]; }
  }];
  const system = {
    matches: dark,
    addEventListener(name, handler) { this.changed = handler; }
  };
  const storage = new Map([['aries-theme', saved], ['theme', legacy]]);
  const document = {
    documentElement: {
      setAttribute(name, value) { attributes[name] = value; }
    },
    querySelectorAll() { return controls; },
    addEventListener(name, handler) {
      (events[name] ||= []).push(handler);
    },
    dispatchEvent(event) {
      (events[event.type] || []).forEach(handler => handler(event));
    }
  };
  const window = {
    matchMedia() { return system; },
    localStorage: {
      getItem(key) {
        if (blocked) throw new Error('Storage denied');
        return storage.get(key);
      },
      setItem(key, value) {
        if (blocked) throw new Error('Storage denied');
        storage.set(key, value);
      }
    },
    addEventListener(name, handler) { windowEvents[name] = handler; }
  };
  vm.runInNewContext(source, {
    window,
    document,
    CustomEvent: class {
      constructor(type, options) { this.type = type; this.detail = options.detail; }
    }
  });
  return { window, document, system, attributes, controls, storage, windowEvents };
}

test('first visit resolves the system preference before the DOM is ready', () => {
  for (const dark of [false, true]) {
    const page = browser({ dark });
    assert.equal(page.attributes['data-theme'], dark ? 'dark' : 'light');
    assert.equal(page.window.siteTheme.preference, 'system');
    page.document.dispatchEvent({ type: 'DOMContentLoaded' });
    assert.equal(page.controls[0].attributes['data-mode'], 'system');
  }
});

test('manual selection persists, overrides the OS, and survives navigation', () => {
  const page = browser();
  const changes = [];
  page.document.addEventListener('themechange', event => changes.push(event.detail));
  page.window.siteTheme.set('dark');
  assert.equal(page.storage.get('aries-theme'), 'dark');
  assert.equal(page.attributes['data-theme'], 'dark');
  assert.equal(page.controls[0].attributes['data-mode'], 'dark');
  page.system.matches = false;
  page.system.changed();
  assert.equal(page.attributes['data-theme'], 'dark');
  assert.equal(changes.length, 1);
  assert.equal(changes[0].theme, 'dark');
  const nextPage = browser({ saved: page.storage.get('aries-theme') });
  assert.equal(nextPage.attributes['data-theme'], 'dark');
});

test('returning to system mode follows subsequent OS changes', () => {
  const page = browser({ saved: 'light', dark: true });
  assert.equal(page.attributes['data-theme'], 'light');
  page.window.siteTheme.set('system');
  assert.equal(page.attributes['data-theme'], 'dark');
  page.system.matches = false;
  page.system.changed();
  assert.equal(page.attributes['data-theme'], 'light');
});

test('blocked storage still permits selection and system fallback', () => {
  const page = browser({ blocked: true, dark: true });
  assert.equal(page.attributes['data-theme'], 'dark');
  assert.doesNotThrow(() => page.window.siteTheme.set('light'));
  assert.equal(page.attributes['data-theme'], 'light');
});

test('invalid saved values and inputs cannot produce an unknown theme', () => {
  const page = browser({ saved: 'invalid' });
  assert.equal(page.window.siteTheme.preference, 'system');
  page.window.siteTheme.set('invalid');
  assert.equal(page.attributes['data-theme'], 'light');
  assert.equal(page.window.siteTheme.preference, 'system');
});

test('selection changes and storage events synchronize controls and tabs', () => {
  const page = browser();
  page.document.dispatchEvent({
    type: 'click',
    target: { closest: () => page.controls[0] }
  });
  assert.equal(page.attributes['data-theme'], 'light');
  page.windowEvents.storage({ key: 'aries-theme', newValue: 'light' });
  assert.equal(page.attributes['data-theme'], 'light');
  assert.equal(page.controls[0].attributes['data-mode'], 'light');
  page.system.matches = true;
  page.windowEvents.storage({ key: 'aries-theme', newValue: null });
  assert.equal(page.attributes['data-theme'], 'dark');
  assert.equal(page.window.siteTheme.preference, 'system');
  page.windowEvents.storage({ key: 'unrelated', newValue: 'light' });
  assert.equal(page.attributes['data-theme'], 'dark');
});

test('clicks cycle auto, light, dark, auto with an accurate accessible label', () => {
  const page = browser({ dark: true });
  const click = () => page.document.dispatchEvent({
    type: 'click', target: { closest: () => page.controls[0] }
  });
  for (const mode of ['light', 'dark', 'system']) {
    click();
    assert.equal(page.window.siteTheme.preference, mode);
    assert.equal(page.controls[0].attributes['data-mode'], mode);
    assert.equal(page.storage.get('aries-theme'), mode);
  }
  assert.equal(page.attributes['data-theme'], 'dark');
  assert.match(page.controls[0].attributes['aria-label'], /当前：自动/);
});

test('legacy theme choices survive the upgrade without overriding new settings', () => {
  const upgraded = browser({ legacy: 'dark' });
  assert.equal(upgraded.window.siteTheme.preference, 'dark');
  assert.equal(upgraded.attributes['data-theme'], 'dark');
  const explicit = browser({ saved: 'system', legacy: 'dark' });
  assert.equal(explicit.window.siteTheme.preference, 'system');
  assert.equal(explicit.attributes['data-theme'], 'light');
});
