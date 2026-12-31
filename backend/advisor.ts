import type { Job } from '../shared/catalog.ts';
import type { Report } from '../shared/score.ts';
const cache = new Map<string, Promise<string>>();

export function coachEnabled() {
  return !!(process.env.COACH_URL && process.env.COACH_MODEL);
}

// Send only labels from our catalog. A student can never inject a prompt through a PDF.
// Cap distinct requests per warm process and reuse identical questions to reduce cost.

export async function coach(job: Job, report: Report) {
  const topic = report.gaps[0]?.name ?? 'showing impact';
  const key = job.id + ':' + topic;
  if (!coachEnabled()) throw new Error('Disabled');
  if (!cache.has(key)) {
    if (cache.size >= 24) throw new Error('Capacity');
    const question = 'Suggest one small portfolio task for a student applying for ' + job.title + '. Focus on ' + topic + '. Use second person, plain text and at most 65 words. Include a deliverable and a way to test it. Do not invent experience, give hiring odds or advise on eligibility.';
    const pending = (async () => {
      const response = await fetch(process.env.COACH_URL!, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(9000),
        headers: {
          'content-type': 'application/json',
          ...(process.env.COACH_API_KEY ? {
            Authorization: 'Bearer ' + process.env.COACH_API_KEY
          } : {})
        },
        body: JSON.stringify({
          model: process.env.COACH_MODEL,
          messages: [{
            role: 'user',
            content: question
          }],
          max_tokens: 200
        })
      });
      if (!response.ok) throw new Error('Upstream failure');
      const content = (await response.json())?.choices?.[0]?.message?.content;
      if (typeof content !== 'string' || !content.trim()) throw new Error('No response');
      return content.trim().slice(0, 700);
    })();
    cache.set(key, pending);
    pending.catch(() => cache.delete(key));
  }
  return await cache.get(key);
}
