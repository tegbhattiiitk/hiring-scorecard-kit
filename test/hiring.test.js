import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { buildDebrief, classifyCompetency } from '../lib/hiring.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function loadBrief() {
  return JSON.parse(readFileSync(path.join(root, 'sample-data', 'job_brief.json'), 'utf8'));
}
function loadScorecards() {
  return JSON.parse(readFileSync(path.join(root, 'sample-data', 'scorecards.json'), 'utf8'));
}
function find(debrief, id) {
  return debrief.find((c) => c.id === id);
}

test('acceptance check: a competency one interviewer skipped stays unknown for them, not guessed', () => {
  const debrief = buildDebrief(loadBrief(), loadScorecards());
  const ownership = find(debrief, 'ownership'); // Priya skipped this one
  assert.equal(ownership.classification.status, 'single_scored');
  assert.equal(ownership.classification.scoredBy, 'Sam');
  const priyaEntry = ownership.byInterviewer.find((e) => e.interviewer === 'Priya');
  assert.equal(priyaEntry.score, null);
  assert.equal(priyaEntry.evidence, '');
});

test('acceptance check: the debrief preserves each interviewer\'s own evidence, never merged into one', () => {
  const debrief = buildDebrief(loadBrief(), loadScorecards());
  const debugging = find(debrief, 'debugging');
  const priya = debugging.byInterviewer.find((e) => e.interviewer === 'Priya');
  const sam = debugging.byInterviewer.find((e) => e.interviewer === 'Sam');
  assert.match(priya.evidence, /connection pool exhaustion/);
  assert.match(sam.evidence, /just tried stuff/);
  assert.notEqual(priya.evidence, sam.evidence);
});

test('a competency where both interviewers scored differently is classified as a disagreement with both scores visible', () => {
  const debrief = buildDebrief(loadBrief(), loadScorecards());
  const disagreement = find(debrief, 'disagreement');
  assert.equal(disagreement.classification.status, 'disagreement');
  const scores = disagreement.classification.scores.map((s) => s.score).sort();
  assert.deepEqual(scores, [2, 4]);
});

test('a competency where both interviewers scored the same is classified as agreement', () => {
  const debrief = buildDebrief(loadBrief(), loadScorecards());
  const codeReview = find(debrief, 'code-review');
  assert.equal(codeReview.classification.status, 'agreement');
  assert.equal(codeReview.classification.score, 4);
});

test('the debrief carries no hire/no-hire field anywhere - the decision stays with people', () => {
  const debrief = buildDebrief(loadBrief(), loadScorecards());
  const serialized = JSON.stringify(debrief).toLowerCase();
  assert.ok(!serialized.includes('"decision"'));
  assert.ok(!serialized.includes('hire_recommendation'));
});

test('classifyCompetency returns unscored when neither interviewer covers a competency', () => {
  const result = classifyCompetency('nonexistent', [
    { interviewer: 'A', entries: {} },
    { interviewer: 'B', entries: {} },
  ]);
  assert.equal(result.status, 'unscored');
});

test('every competency in the fixture resolves to one of the four defined statuses', () => {
  const debrief = buildDebrief(loadBrief(), loadScorecards());
  for (const c of debrief) {
    assert.ok(['agreement', 'disagreement', 'single_scored', 'unscored'].includes(c.classification.status));
  }
});
