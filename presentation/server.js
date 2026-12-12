const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const scenarios = {
  partners: require('./scenarios/dns'),
  channels: require('./scenarios/websocket'),
  documents: require('./scenarios/permissions'),
};

const host = '127.0.0.1';
const port = 3101;
const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
]);

const pages = new Map(Array.from(assets, ([route, [file, type]]) => [route, {
  body: fs.readFileSync(path.join(__dirname, file)),
  type,
}]));

const api = new Map();
const catalog = Object.fromEntries(Object.entries(scenarios).map(([id, scenario]) => {
  for (const sample of scenario.samples) {
    api.set(`/api/scenarios/${id}/${sample.id}`, () => ({
      result: scenario.run(sample),
      notes: sample.id === 'review' ? { ...scenario.notes, code: scenario.run.toString() } : null,
    }));
  }
  return [id, {
    ...scenario.display,
    samples: scenario.samples.map(({ id, label, note }) => ({ id, label, note })),
  }];
}));
api.set('/api/scenarios', () => catalog);

const server = http.createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const route = request.url.split('?')[0];
  if (route === '/favicon.ico') {
    response.writeHead(204).end();
    return;
  }

  const getData = api.get(route);
  const page = getData
    ? { body: Buffer.from(JSON.stringify(getData())), type: 'application/json; charset=utf-8' }
    : pages.get(route);
  if (!page) {
    response.writeHead(404).end();
    return;
  }

  response.writeHead(200, {
    'Content-Type': page.type,
    'Content-Length': page.body.length,
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
  }).end(request.method === 'HEAD' ? undefined : page.body);
});

server.on('error', (error) => {
  console.error(`Không mở được trang trình chiếu: ${error.message}`);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`Relay — http://${host}:${port}`);
});
