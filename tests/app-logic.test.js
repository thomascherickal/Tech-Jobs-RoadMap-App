// Unit tests for the roadmap matching, scoring and text helpers in the static/ modules.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadApp, catalog } = require('./app-harness');

test('normalize trims, lowercases and collapses spaces, and treats empty input as ""', async () => {
  const { app } = await loadApp({ data: catalog() });
  assert.equal(app.normalize('  Data   ANALYST '), 'data analyst');
  assert.equal(app.normalize(undefined), '');
});

test('escapeHtml escapes every HTML special character', async () => {
  const { app } = await loadApp({ data: catalog() });
  assert.equal(app.escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#039;&amp;&#039;&lt;/a&gt;');
});

test('availableOptions lists sorted, unique roles without the catch-all entries', async () => {
  const { app } = await loadApp({ data: catalog() });
  const { currentRoles, targetRoles } = app.availableOptions(catalog().roadmaps);
  assert.deepEqual([...currentRoles], ['Data Analyst', 'Software Engineer']);
  assert.deepEqual([...targetRoles], ['AI Engineer', 'ML Engineer']);
});

test('findRoadmap prefers an exact match, then target, then current, then the general default', async () => {
  const { app } = await loadApp({ data: catalog() });
  const maps = catalog().roadmaps;
  const find = (c, t) => app.findRoadmap(c, t, maps);
  assert.equal(find('software engineer', ' AI  Engineer').matchType, 'Exact match');
  assert.equal(find('Designer', 'ML Engineer').matchType, 'Closest default for target role');
  assert.equal(find('Data Analyst', 'Robotics').matchType, 'Closest default for current role');
  const generic = find('Designer', 'Robotics');
  assert.equal(generic.matchType, 'General default');
  assert.equal(generic.roadmap.title, 'Any Role to AI Generalist');
});

test('difficultyScore gives experience credit, labels the score and clamps it', async () => {
  const { app } = await loadApp({ data: catalog() });
  const score = (years, base) => app.difficultyScore(years, { base_difficulty: base });
  assert.equal(score(0, 90).label, 'High');
  assert.equal(score(2, 70).label, 'Moderate');
  assert.deepEqual({ ...score(2, 70) }, { score: 62, label: 'Moderate', base: 70, experienceCredit: 8 });
  assert.equal(score(5, 70).label, 'Manageable');
  assert.equal(score(20, 30).score, 20, 'never below 20');
  assert.equal(score(0, 120).score, 95, 'never above 95');
  assert.equal(score(20, 70).experienceCredit, 30, 'credit caps at 30');
});

test('difficultyScore falls back to base 72 and treats bad or negative years as zero', async () => {
  const { app } = await loadApp({ data: catalog() });
  assert.equal(app.difficultyScore('abc', {}).base, 72);
  assert.equal(app.difficultyScore('abc', {}).experienceCredit, 0);
  assert.equal(app.difficultyScore(-4, {}).experienceCredit, 0);
});

test('buildContext combines the match, the score and the typed input', async () => {
  const { app } = await loadApp({ data: catalog() });
  const ctx = app.buildContext('Software Engineer', 'AI Engineer', '3');
  assert.equal(ctx.matchType, 'Exact match');
  assert.equal(ctx.input.yearsOfExperience, 3);
  assert.equal(ctx.difficulty.score, 58);
});
