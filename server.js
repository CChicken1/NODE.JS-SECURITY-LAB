const http2 = require('http2');
const fs = require('fs');

const server = http2.createSecureServer({
  key: fs.readFileSync('certs/key.pem'),
  cert: fs.readFileSync('certs/cert.pem'),
});

let openSessions = 0;
let totalOpened = 0;

server.on('session', (session) => {
  totalOpened++;
  openSessions++;
  const id = totalOpened;
  console.log(`[session #${id}] OPEN   (open=${openSessions}, total=${totalOpened})`);
  session.on('close', () => {
    openSessions--;
    console.log(`[session #${id}] CLOSE  (open=${openSessions})`);
  });
  session.on('error', (e) => console.log(`[session #${id}] ERROR: ${e.code || e.message}`));
});

server.on('stream', (stream) => {
  stream.respond({ ':status': 200, 'content-type': 'text/plain' });
  stream.write('hello ');
  stream.on('error', () => {});
});

server.listen(8443, '127.0.0.1', () => {
  console.log('HTTP/2 TLS lab server: https://127.0.0.1:8443');
});
