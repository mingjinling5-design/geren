const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

function loadApp() {
  const nav = { innerHTML: '' };
  const context = vm.createContext({
    window: { matchMedia() { return { matches: true }; } },
    document: {
      readyState: 'loading',
      addEventListener() {},
      getElementById(id) { return id === 'nav-list' ? nav : null; },
      querySelectorAll() { return []; },
      querySelector() { return null; }
    },
    localStorage: { setItem() {} },
    clearInterval() {}, setInterval() {}, clearTimeout() {}, setTimeout() {}
  });
  for (const name of ['content.js', 'app.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../assets/js', name), 'utf8'), context);
  }
  return { app: context.window.SiteApp, nav };
}

test('imported executable links render as inert anchors, including mixed case and controls', () => {
  const { app, nav } = loadApp();
  for (const href of ['javascript:alert(1)', '  JaVaScRiPt:alert(1)', 'java\nscript:alert(1)',
    'java\tscript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:msgbox(1)']) {
    assert.equal(app.importContent(JSON.stringify({ hero: {}, nav: [{ label: 'test', href }] })), true);
    assert.match(nav.innerHTML, /href="#"/);
    assert.doesNotMatch(nav.innerHTML, /alert|msgbox/);
  }
});

test('local anchors, relative pages, web, mail and telephone links remain usable', () => {
  const { app, nav } = loadApp();
  for (const href of ['#projects', 'projects/example.html', '/me/', 'https://example.com/',
    'http://localhost:8000/', 'mailto:hello@example.com', 'tel:+8612345']) {
    assert.equal(app.importContent(JSON.stringify({ hero: {}, nav: [{ label: 'test', href }] })), true);
    assert.ok(nav.innerHTML.includes(`href="${href}"`));
  }
});

test('the editor and stored content render through the same link check', () => {
  const { app, nav } = loadApp();
  app.setContent({ nav: [{ label: 'test', href: 'javascript:alert(1)' }] });
  assert.match(nav.innerHTML, /href="#"/);
  app.getContent().nav[0].href = 'javascript:alert(2)';
  app.refresh();
  assert.match(nav.innerHTML, /href="#"/);
});
