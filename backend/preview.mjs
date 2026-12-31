/**
 * Serve the included offline release against the current API for a quick demo.
 * Development uses Express + Vite in server.mjs instead.
 */
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import analyze from '../api/analyze.ts';

const index=readFileSync(new URL('../demo/index.html',import.meta.url));
const port=Number(process.env.PORT||3000);
createServer((req,res)=>{
  if(req.url==='/api/analyze')return analyze(req,res);
  if(req.url!=='/' && req.url!=='/index.html'){
    res.writeHead(404).end('Not found');
    return;
  }
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  res.end(index);
}).listen(port,'127.0.0.1',()=>console.log('Running at http://127.0.0.1:'+port));
