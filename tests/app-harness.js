// Runs the static/ modules in a sandbox with a fake DOM, so tests can drive it like the page does.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const ORDER = ['state', 'util', 'match', 'render', 'pdf-draw', 'pdf-month', 'pdf', 'preview', 'data-load', 'main'];
const files = ORDER.map((name) => join(__dirname, '..', 'static', `${name}.js`));
const sources = files.map((file) => readFileSync(file, 'utf8'));

/** A fake element that records what the app writes to it and the listeners it adds. */
function element() {
  const el = { value: '', textContent: '', innerHTML: '', hidden: false, style: {}, listeners: {}, scrolled: 0 };
  el.addEventListener = (type, fn) => (el.listeners[type] = fn);
  el.scrollIntoView = () => (el.scrolled += 1);
  el.fire = (type, event = {}) => el.listeners[type]({ preventDefault: () => (event.prevented = true), ...event });
  return el;
}

/** A jsPDF stand-in that logs every call; `lines` is how many lines splitTextToSize returns. */
function fakePdf(lines = 1) {
  const calls = [];
  const doc = new Proxy({}, { get: (_, name) => (...args) => {
    calls.push([name, ...args]);
    return name === 'splitTextToSize' ? Array.from({ length: lines }, (_, i) => `${args[0]}#${i}`) : undefined;
  } });
  return { calls, jsPDF: function jsPDF() { return doc; } };
}

/** A fake fetch that serves `routes` (path suffix -> JSON) and answers 404 for anything else. */
function fakeFetch(routes) {
  return async (path) => {
    const hit = Object.keys(routes).find((suffix) => path.endsWith(suffix));
    return hit === undefined
      ? { ok: false, status: 404 }
      : { ok: true, status: 200, json: async () => routes[hit] };
  };
}

/** Loads the app. `missing` lists selectors that return null; `data` and `extras` are the two JSON files. */
async function loadApp({ data = {}, extras = {}, jspdf, missing = [], routes } = {}) {
  const els = {};
  const alerts = [];
  const document = { querySelector: (sel) => (missing.includes(sel) ? null : (els[sel] ??= element())) };
  const fetch = fakeFetch(routes ?? { 'roadmaps-data.json': data, 'references.json': extras });
  const window = { jspdf };
  const context = vm.createContext({ document, window, fetch, alert: (m) => alerts.push(m), Promise, Error, Number, String, Math, Set });
  sources.forEach((source, i) => vm.runInContext(source, context, { filename: files[i] }));
  await new Promise((resolve) => setImmediate(resolve));
  return { app: context, els, el: (sel) => document.querySelector(sel), alerts, window };
}

const month = (n, extra = {}) => ({ month: n, focus: `Focus ${n}`, tasks: [`Task ${n}`], ...extra });
const roadmap = (current, target, extra = {}) => ({
  current_role: current, target_ai_role: target, title: `${current} to ${target}`,
  summary: `Summary for ${target}`, base_difficulty: 70, months: [month(1)], ...extra,
});
/** A small catalog with one roadmap for each match type. */
const catalog = () => ({ roadmaps: [
  roadmap('Software Engineer', 'AI Engineer'),
  roadmap('Any Role', 'ML Engineer', { base_difficulty: 90 }),
  roadmap('Data Analyst', 'AI Generalist', { base_difficulty: 40 }),
  roadmap('Any Role', 'AI Generalist', { base_difficulty: undefined, months: [month(13, { references: [{ title: 'Own', url: 'https://own.test' }] })] }),
] });

module.exports = { loadApp, fakePdf, catalog, roadmap, month };
