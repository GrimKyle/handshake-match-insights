import type { IncomingMessage, ServerResponse } from 'node:http';
import { analyze } from '../backend/service.ts';

// One HTTP contract for the Express server and Vercel's Node function.
export default async function handler(req: IncomingMessage & {
  body?: unknown;
}, res: ServerResponse) {
  const send = (code: number, body: unknown) => {
    res.writeHead(code, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(JSON.stringify(body));
  };
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(405, {
      error: 'POST required'
    });
  }
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] ?? '')) return send(415, {
    error: 'JSON required'
  });
  const max = 4096;
  const large = () => send(413, {
    error: 'Too large'
  });
  if (Number(req.headers['content-length']) > max) return large();
  try {
    let data = req.body;
    if (data === undefined) {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > max) return large();
        chunks.push(chunk);
      }
      data = Buffer.concat(chunks).toString('utf8');
    }
    if (typeof data === 'string') data = JSON.parse(data);
    if (Buffer.byteLength(JSON.stringify(data)) > max) return large();
    const result = await analyze(data);
    return result ? send(200, result) : send(400, {
      error: 'Invalid match signals'
    });
  } catch {
    return send(400, {
      error: 'Unable to read request'
    });
  }
}
