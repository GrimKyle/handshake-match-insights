import { jobs } from '../shared/catalog.ts';
import { eligibilityKeys, evaluate, type Signals } from '../shared/score.ts';
import { coach, coachEnabled } from './advisor.ts';

function record(x: unknown): x is Record<string, unknown> {
  return x !== null && typeof x === 'object' && !Array.isArray(x);
}

function exact(x: unknown, keys: string[]): x is Record<string, unknown> {
  return record(x) && Object.keys(x).length === keys.length && keys.every(k => Object.hasOwn(x, k));
}

function signalsValid(s: unknown, skills: string[]): s is Signals {
  if (!exact(s, ['graduation', 'levels', 'checks', 'quality'])) return false;
  const {
    graduation: g,
    levels,
    checks,
    quality
  } = s;
  const validMonth = g === null || (
    typeof g === 'number' && Number.isInteger(g) && g >= 200001 &&
    g <= 209912 && g % 100 >= 1 && g % 100 <= 12
  );
  return validMonth &&
    exact(levels, skills) &&
    Object.values(levels).every(v => v === 'demonstrated' || v === 'listed' || v === 'missing' || v === 'related') &&
    exact(checks, [...eligibilityKeys]) &&
    Object.values(checks).every(v => v === 'match' || v === 'check' || v === 'outside') &&
    Array.isArray(quality) && quality.length === 4 && quality.every(v => typeof v === 'boolean');
}

export async function analyze(body: unknown) {
  if (!exact(body, ['jobId', 'signals', 'advice']) || typeof body.advice !== 'boolean') return null;
  const job = jobs.find(j => j.id === body.jobId);
  if (!job || !signalsValid(body.signals, job.weights.map(([id]) => id))) return null;
  const report = evaluate(job, body.signals);
  const enabled = coachEnabled();
  const tip = body.advice && enabled ? await coach(job, report).catch(() => null) : null;
  return {
    report,
    enabled,
    tip
  };
}
