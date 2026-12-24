import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
import {cardRoutes} from './cards-server.js';
const app = express();
app.disable('x-powered-by');

const publicFiles = [
  'sarko-3d.css', 'sarko-3d.js', 'account-information.css',
  'icon-192.png', 'assets/illustrations/hero-Sarko.jpg', 'package-integrity.json'
];

// The public website serves the studio and support pages. The Android app
// loads its separately packaged Classic runtime from its own device origin.
function send(file, headers = {}) {
  return (_request, response) => response.sendFile(file, {
    root, headers: {'Cache-Control': 'no-cache', ...headers}
  });
}

app.get(['/studio', '/sarko-3d', '/sarko-3d.html'], send('sarko-3d.html'));
app.get('/index.html', (_request, response) => response.redirect(302, '/'));
app.get('/classic', (_request, response) => response.redirect(302, '/studio#classic-android'));
app.get(['/privacy-policy', '/privacy-policy.html'], send('privacy-policy.html'));
app.get(['/account-deletion', '/account-deletion.html'], send('account-deletion.html'));
app.get('/sarko-3d.xml', send('sarko-3d.xml', {'Content-Type': 'application/atom+xml; charset=utf-8'}));
cardRoutes(app, root, express);
for (const file of publicFiles) app.get('/' + file, send(file));
app.get('/health', (_request, response) => response.json({status: 'ok', game: 'Sarko Classic RPG'}));
app.use((_request, response) => response.status(404).send('Not found'));

app.listen(Number(process.env.PORT) || 3000, process.env.HOST || '0.0.0.0', () => {
  console.log('Sarko studio website is ready.');
});
