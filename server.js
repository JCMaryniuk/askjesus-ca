import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url));
const app=express();
app.disable('x-powered-by');
app.get(/^\/(privacy-policy|account-deletion|sarko-3d)\/?$/, (request, response) => {
  response.sendFile(`${request.params[0]}.html`, {root, headers:{'Cache-Control':'no-cache'}});
});
app.get('/sarko-3d.xml', (_request, response) => {
  response.sendFile('sarko-3d.xml', {root, headers:{'Content-Type':'application/atom+xml; charset=utf-8', 'Cache-Control':'no-cache'}});
});
app.use(express.static(root,{index:'index.html',maxAge:'1h',setHeaders(response,file){if(/\.(html|m?js|json|css|webmanifest)$/.test(file))response.setHeader('Cache-Control','no-cache');}}));
app.get('/health',(_request,response)=>response.json({status:'ok',game:'Sarko Classic RPG'}));
app.use((_request,response)=>response.status(404).send('Not found'));
app.listen(Number(process.env.PORT)||3000,process.env.HOST||'0.0.0.0',()=>console.log('Sarko Classic RPG is ready.'));
