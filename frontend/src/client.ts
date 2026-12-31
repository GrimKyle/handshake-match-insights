import type { Job } from '../../shared/catalog.ts';
import { evaluate, type Report, type Signals } from '../../shared/score.ts';
type Result = {
  report: Report;
  enabled: boolean;
  tip: string | null;
};

export async function requestMatch(job: Job, signals: Signals, advice = false): Promise<Result & {
  local: boolean;
}> {
  if (location.protocol !== 'file:' && !location.hostname.endsWith('.github.io')) {
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          jobId: job.id,
          signals,
          advice
        }),
        signal: AbortSignal.timeout(advice ? 12000 : 4000)
      });
      if (!res.ok) throw new Error('API unavailable');
      const response: Result = await res.json();
      if (!response.report?.rows) throw new Error('Unexpected response');
      return {
        ...response,
        local: false
      };
    } catch {
      // Keep the basic experience usable on static hosts or when offline.
    }
  }
  return {
    report: evaluate(job, signals),
    enabled: false,
    tip: null,
    local: true
  };
}
