// Tests for the PDF export: library missing, one page, and long content that forces new pages.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, fakePdf, catalog, month } = require('./app-harness');

const names = (pdf) => pdf.calls.map((call) => call[0]);
const submit = (el) => {
  el('#current-role').value = 'Software Engineer';
  el('#target-ai-role').value = 'AI Engineer';
  el('#years-of-experience').value = '2';
  el('#roadmap-form').fire('submit');
};

test('download does nothing before a roadmap is generated', async () => {
  const pdf = fakePdf();
  const { el, alerts } = await loadApp({ data: catalog(), jspdf: { jsPDF: pdf.jsPDF } });
  el('#download-pdf').fire('click');
  assert.equal(pdf.calls.length, 0);
  assert.equal(alerts.length, 0);
});

test('an alert explains when the PDF library has not loaded', async () => {
  const { el, alerts } = await loadApp({ data: catalog() });
  submit(el);
  el('#download-pdf').fire('click');
  assert.match(alerts[0], /PDF library is still loading/);
});

test('a short roadmap is drawn on one page and saved under the target role name', async () => {
  const pdf = fakePdf();
  const data = catalog();
  data.roadmaps[0].months = [month(1, { upskilling_instructions: ['Step'], references: [{ title: 'T', url: 'https://t.test' }] })];
  const { el } = await loadApp({ data, jspdf: { jsPDF: pdf.jsPDF } });
  submit(el);
  el('#download-pdf').fire('click');
  assert.equal(names(pdf).includes('addPage'), false);
  assert.ok(names(pdf).includes('textWithLink'));
  assert.deepEqual(pdf.calls.at(-1), ['save', 'ai-engineer-roadmap.pdf']);
});

test('months without instructions or references still draw', async () => {
  const pdf = fakePdf();
  const { el } = await loadApp({ data: catalog(), jspdf: { jsPDF: pdf.jsPDF } });
  submit(el);
  el('#download-pdf').fire('click');
  assert.equal(names(pdf).includes('textWithLink'), false);
  assert.equal(names(pdf).at(-1), 'save');
});

test('long text and many months add pages with the background and footer redrawn', async () => {
  const pdf = fakePdf(60);
  const data = catalog();
  const refs = [1, 2, 3].map((n) => ({ title: `R${n}`, url: `https://r${n}.test` }));
  data.roadmaps[0].months = [1, 2, 3].map((n) => month(n, { upskilling_instructions: ['Step'], references: refs }));
  const { el } = await loadApp({ data, jspdf: { jsPDF: pdf.jsPDF } });
  submit(el);
  el('#download-pdf').fire('click');
  const pages = names(pdf).filter((name) => name === 'addPage').length;
  assert.ok(pages >= 3, `expected several pages, got ${pages}`);
  assert.ok(names(pdf).filter((name) => name === 'rect').length > pages);
});

test('a month that does not fit starts on a new page before it is drawn', async () => {
  const pdf = fakePdf(1);
  const data = catalog();
  data.roadmaps[0].months = [1, 2, 3, 4, 5].map((n) => month(n, { tasks: Array(8).fill('Task') }));
  const { el } = await loadApp({ data, jspdf: { jsPDF: pdf.jsPDF } });
  submit(el);
  el('#download-pdf').fire('click');
  assert.ok(names(pdf).includes('addPage'));
});

test('a reference link that lands below the page bottom moves to a new page', async () => {
  const refs = Array.from({ length: 30 }, (_, n) => ({ title: `R${n}`, url: `https://r${n}.test` }));
  const data = catalog();
  data.roadmaps[0].months = [month(1, { references: refs })];
  const pdf = fakePdf(1);
  const { el } = await loadApp({ data, jspdf: { jsPDF: pdf.jsPDF } });
  submit(el);
  el('#download-pdf').fire('click');
  const links = pdf.calls.filter((call) => call[0] === 'textWithLink').map((call) => call[3]);
  assert.ok(links.some((y, i) => y < links[i - 1]), 'link positions restart at the top of a new page');
});
