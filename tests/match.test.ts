import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jobs } from '../shared/catalog.ts';
import { samples } from '../frontend/src/samples.ts';
import { extract, graduation, alternatives } from '../frontend/src/extract.ts';
import { evaluate } from '../shared/score.ts';
import { validate } from '../frontend/src/pdf.ts';
const job = jobs[0];

function match(text: string) {
  return evaluate(job, extract(job, text).signals);
}

test('each role has distinct criteria totaling 100', () => {
  for (const j of jobs) {
    assert.equal(j.weights.reduce((sum, [, w]) => sum + w, 0), 100);
    assert.equal(new Set(j.weights.map(([id]) => id)).size, j.weights.length);
  }
});

test('the initial high match still has a graduation conflict', () => {
  const r = match(samples[0].text);
  assert.equal(r.score, 78);
  assert.equal(r.strong.length, 6);
  assert.deepEqual(r.gaps.map(g => g.name), ['React', 'TypeScript']);
  assert.equal(r.checks[0].status, 'outside');
  assert.equal(r.count, 4);
});

test('school or name cannot change score, changing date only affects eligibility', () => {
  const r = match(samples[0].text.replace('Sam Rivera', 'Lee Turner').replace('Pine Coast', 'New').replace('December 2028', 'May 2028'));
  assert.equal(r.score, 78);
  assert.equal(r.checks[0].status, 'match');
});

test('no data, ambiguous dates and unsupported text need review', () => {
  assert.equal(match('').score, 0);
  assert.equal(match('').checks[0].status, 'check');
  assert.equal(graduation('Expected graduation: June 2027\nGraduation: May 2028'), null);
  assert.equal(graduation('Expected 2028'), null);
  assert.equal(graduation('Work experience: May 2027'), null);
  assert.throws(() => validate('  '));
  assert.throws(() => validate('ab'.repeat(13000)));
});

test('date formats and inclusive boundaries', () => {
  for (const [date, status] of [['Feb 2027', 'outside'], ['March 2027', 'match'], ['Spring 2028', 'match'], ['May 2028', 'match'], ['06/2028', 'outside'], ['Fall 2028', 'outside']]) {
    assert.equal(match('Expected graduation: ' + date).checks[0].status, status, date);
  }
});

test('mentions cap at half credit, negation gets none, example gets full', () => {
  assert.equal(match('React, React, React, React').score, 7);
  assert.equal(match('No experience with React').score, 0);
  assert.equal(match('Built a reusable React job card.').score, 14);
  assert.equal(match('reactive UI and scripts').score, 0);
});

test('concept vectors surface related experience without full credit', () => {
  const r = extract(job, 'Built HTTP routes returning JSON responses.');
  assert.equal(r.signals.levels.api, 'related');
  assert.equal(evaluate(job, r.signals).score, 8);
  assert.equal(match('Built a route for my hike.').score, 0);
});

test('different students and roles yield different results', () => {
  assert.equal(match(samples[1].text).score, 100);
  assert.equal(match(samples[2].text).score, 21);
  assert.equal(evaluate(jobs[1], extract(jobs[1], samples[0].text).signals).score, 72);
  assert.equal(evaluate(jobs[2], extract(jobs[2], samples[2].text).signals).score, 100);
});

test('only explicit authorization counts', () => {
  assert.equal(extract(jobs[1], 'New York, US').signals.checks.authorization, 'check');
  assert.equal(extract(jobs[1], 'Not authorized to work in the US').signals.checks.authorization, 'check');
  assert.equal(extract(jobs[1], 'Authorized to work in the US').signals.checks.authorization, 'match');
});

test('rewrite examples preserve quantitative claims and never create metrics', () => {
  for (const {
    text
  } of samples) for (const {
    line,
    draft
  } of alternatives(text)) {
    assert.deepEqual(draft.match(/\d+/g), line.match(/\d+/g));
    assert.notEqual(draft, line);
  }
  assert.ok(alternatives('• Built an expense tracker.')[0].draft.includes('[add a verified result]'));
});
