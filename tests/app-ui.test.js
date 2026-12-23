// Integration tests: load the static/ modules against a fake page and drive its form, preview and buttons.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, catalog, month } = require('./app-harness');

const PREVIEW = ['#experience-val', '#preview-difficulty', '#preview-meter-fill', '#preview-credit'];

test('loading fills both selects, escaped, and adds the extra references to each month', async () => {
  const data = catalog();
  data.roadmaps[0].current_role = 'Software <Engineer>';
  const { el, app } = await loadApp({ data, extras: { 1: [1, 2, 3, 4, 5].map((n) => ({ title: `R${n}`, url: `https://r${n}.test` })) } });
  assert.match(el('#current-role').innerHTML, /<option value="Software &lt;Engineer&gt;">/);
  assert.match(el('#target-ai-role').innerHTML, /AI Engineer/);
  const ctx = app.buildContext('Any', 'Robotics', 0);
  assert.deepEqual([...ctx.roadmap.months[0].references.map((r) => r.title)], ['Own'], 'month 13 has no extras');
  assert.ok(app.buildContext('Software <Engineer>', 'AI Engineer', 0).roadmap.months[0].references.length >= 5);
});

test('a data file without roadmaps shows an error instead of the empty state', async () => {
  const { el } = await loadApp({ data: {} });
  assert.match(el('#empty-state').innerHTML, /Data load failed/);
  assert.match(el('#empty-state').innerHTML, /Roadmap data was not loaded\./);
});

test('a missing data file shows the failing path and status', async () => {
  const { el } = await loadApp({ routes: {} });
  assert.match(el('#empty-state').innerHTML, /Could not load static\/roadmaps-data\.json \(404\)\./);
});

test('the live preview colours the meter by difficulty band', async () => {
  const { el } = await loadApp({ data: catalog() });
  const meter = el('#preview-meter-fill');
  const pick = (current, target, years) => {
    el('#current-role').value = current;
    el('#target-ai-role').value = target;
    el('#years-of-experience').value = years;
  };
  pick('Designer', 'ML Engineer', '0');
  el('#current-role').fire('change');
  assert.equal(meter.style.background, 'var(--danger)');
  assert.equal(el('#preview-difficulty').textContent, '90%');
  assert.equal(el('#experience-val').textContent, 0);
  pick('Software Engineer', 'AI Engineer', '1');
  el('#target-ai-role').fire('change');
  assert.equal(meter.style.background, 'var(--accent-2)');
  pick('Software Engineer', 'AI Engineer', '6');
  el('#years-of-experience').fire('input');
  assert.equal(meter.style.background, 'var(--accent)');
  assert.match(el('#preview-credit').textContent, /24 point experience credit \(Manageable\)/);
});

test('the live preview skips work until both roles are chosen, and tolerates missing preview parts', async () => {
  const { el, app } = await loadApp({ data: catalog(), missing: PREVIEW });
  el('#current-role').value = '';
  app.updateLivePreview();
  el('#current-role').value = 'Software Engineer';
  el('#target-ai-role').value = 'AI Engineer';
  assert.doesNotThrow(() => app.updateLivePreview());
});

test('the live preview does nothing when no roadmaps loaded', async () => {
  const { el, app } = await loadApp({ data: { roadmaps: [] } });
  el('#current-role').value = 'A';
  el('#target-ai-role').value = 'B';
  app.updateLivePreview();
  assert.equal(el('#preview-difficulty').textContent, '');
});

test('submitting the form renders the roadmap, escaped, and reveals the result', async () => {
  const { el } = await loadApp({ data: catalog() });
  el('#current-role').value = 'Software Engineer';
  el('#target-ai-role').value = 'AI Engineer';
  el('#years-of-experience').value = '2';
  const event = {};
  el('#roadmap-form').fire('submit', event);
  assert.equal(el('#roadmap-title').textContent, 'Software Engineer to AI Engineer');
  assert.equal(el('#meta-experience').textContent, '2 years');
  assert.match(el('#difficulty-label').textContent, /Moderate \| 8 point/);
  assert.match(el('#timeline').innerHTML, /Month 1/);
  assert.equal(el('#empty-state').hidden, true);
  assert.equal(el('#result').hidden, false);
  assert.equal(el('#result').scrolled, 1);
});

test('renderTimeline copes with months that have no instructions or references', async () => {
  const { el, app } = await loadApp({ data: catalog() });
  app.renderTimeline([month(2, { tasks: ['<b>x</b>'], upskilling_instructions: ['Do it'], references: [{ title: 'T', url: 'https://t.test/?a=1&b=2' }] }), month(3)]);
  assert.match(el('#timeline').innerHTML, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(el('#timeline').innerHTML, /<li>Do it<\/li>/);
  assert.match(el('#timeline').innerHTML, /href="https:\/\/t.test\/\?a=1&amp;b=2"/);
});

test('"New roadmap" scrolls back to the form', async () => {
  const { el } = await loadApp({ data: catalog() });
  el('#new-roadmap').fire('click');
  assert.equal(el('#roadmap-form').scrolled, 1);
});
