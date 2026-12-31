import express from 'express';
import handler from '../api/analyze.ts';
import { fileURLToPath } from 'node:url';

const app = express();
app.disable('x-powered-by');
app.all('/api/analyze', handler);
if(process.argv.includes('--dev')){
  const { createServer } = await import('vite');
  const vite=await createServer({server:{middlewareMode:true},appType:'spa'});
  app.use(vite.middlewares);
} else {
  app.use(express.static(fileURLToPath(new URL('../dist/',import.meta.url))));
}
const port = Number(process.env.PORT || 3000);
app.listen(port,()=>console.log('Match insights running at http://localhost:'+port));
