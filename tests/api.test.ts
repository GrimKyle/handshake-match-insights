import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import handler from '../api/analyze.ts';
import { analyze } from '../backend/service.ts';
import { extract } from '../frontend/src/extract.ts';
import { samples } from '../frontend/src/samples.ts';
import { jobs } from '../shared/catalog.ts';
const {
  signals
} = extract(jobs[0], samples[0].text);
const body = {
  jobId: 'orbit',
  signals,
  advice: false
};

test('API contract excludes text, names, bullet evidence and file paths', async () => {
  const output = await analyze(body);
  assert.equal(output?.report.score, 78);
  assert.doesNotMatch(JSON.stringify([body, output]), /Sam Rivera|classmates|Pine Coast|450 students|\.pdf/);
  assert.equal(await analyze({
    ...body,
    text: samples[0].text
  }), null);
  assert.equal(await analyze({
    ...body,
    signals: {
      ...signals,
      contact: 'test'
    }
  }), null);
});

test('reject unknown job, forged skill, invalid date and unexpected level', async () => {
  assert.equal(await analyze({
    ...body,
    jobId: 'not-a-role'
  }), null);
  for (const extra of [{
    graduation: 202713
  }, {
    quality: []
  }, {
    levels: {
      ...signals.levels,
      java: 'listed'
    }
  }, {
    levels: {
      ...signals.levels,
      python: 'expert'
    }
  }]) {
    assert.equal(await analyze({
      ...body,
      signals: {
        ...signals,
        ...extra
      }
    }), null);
  }
});

test('real HTTP handler returns 200, 405, 415, 400 and 413', async t => {
  const server = createServer(handler);
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.close();
  });
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const url = 'http://127.0.0.1:' + address.port + '/api/analyze';
  const send = (data: string, contentType = 'application/json') => fetch(url, {
    method: 'POST',
    body: data,
    headers: {
      'Content-Type': contentType
    }
  });
  const ok = await send(JSON.stringify(body));
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  assert.equal((await ok.json()).report.score, 78);
  assert.equal((await fetch(url)).status, 405);
  assert.equal((await send('hello', 'text/plain')).status, 415);
  assert.equal((await send('{')).status, 400);
  assert.equal((await send('{}')).status, 400);
  assert.equal((await send('x'.repeat(5000))).status, 413);
});

test('optional AI receives catalog labels only and cannot change scores', async t => {
  const old = {
    ...process.env
  };
  t.after(() => {
    process.env = old;
  });
  process.env.COACH_URL = 'https://example.invalid/v1/chat/completions';
  process.env.COACH_MODEL = 'fake';
  let prompt = '';
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    prompt = String(init.body);
    return Response.json({
      choices: [{
        message: {
          content: 'Build a search component.'
        }
      }]
    });
  });
  const r = await analyze({
    ...body,
    advice: true
  });
  assert.equal(r?.report.score, 78);
  assert.equal(r?.tip, 'Build a search component.');
  assert.match(prompt, /React/);
  assert.doesNotMatch(prompt, /Sam|2028|450|Python|78%|resume|Rivera/);
});
