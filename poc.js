const tls = require('tls');

function frame(type, flags, streamId, payload) {
  const h = Buffer.alloc(9);
  h.writeUIntBE(payload.length, 0, 3);
  h[3] = type; h[4] = flags;
  h.writeUInt32BE(streamId & 0x7fffffff, 5);
  return Buffer.concat([h, payload]);
}

function headerBlock() {
  const auth = Buffer.from('127.0.0.1');
  return Buffer.concat([
    Buffer.from([0x82, 0x87, 0x84]),
    Buffer.from([0x41, auth.length]),
    auth
  ]);
}

const socket = tls.connect({
  host: '127.0.0.1', port: 8443,
  rejectUnauthorized: false,
  ALPNProtocols: ['h2']
}, () => {
  console.log('[client] TLS ok, ALPN =', socket.alpnProtocol);

  socket.write(Buffer.from('PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n'));
  socket.write(frame(0x04, 0x00, 0, Buffer.alloc(0)));
  socket.write(frame(0x01, 0x04, 1, headerBlock()));
  console.log('[client] stream 1 opened');

  setTimeout(() => {
    const goaway = Buffer.alloc(8);
    goaway.writeUInt32BE(0, 0);
    goaway.writeUInt32BE(0, 4);
    socket.write(frame(0x07, 0x00, 0, goaway));
    console.log('[client] GOAWAY(NO_ERROR) sent');

    setTimeout(() => {
      const bad = Buffer.alloc(9);
      bad.writeUIntBE(16385, 0, 3);
      bad[3] = 0x00;
      bad[4] = 0x00;
      bad.writeUInt32BE(1, 5);
      socket.write(bad);
      console.log('[client] oversized DATA header sent (16385)');
    }, 100);
  }, 300);
});

socket.on('error', (e) => console.log('[client] error:', e.message));
setTimeout(() => process.exit(0), 2000);
