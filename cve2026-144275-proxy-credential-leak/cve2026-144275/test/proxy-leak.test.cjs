const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const express = require('express');
const cveLab = require('../server.cjs');

test('Mô phỏng tái hiện lỗi rò rỉ credentials và kiểm chứng bản vá CVE-2026-144275', async (t) => {
  const app = express().use('/cve2026-144275', cveLab);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => {
    server.close();
    server.closeAllConnections?.();
  });
  await once(server, 'listening');

  const baseUrl = `http://127.0.0.1:${server.address().port}/cve2026-144275/`;
  const badPayload = 'svc-ci:T0ken/With/Slash@proxy.corp.local:3128';

  // 1. Kiểm tra dữ liệu mô phỏng trước/sau vá
  const simRes = await fetch(`${baseUrl}simulation/before`);
  assert.equal(simRes.status, 200);
  const simData = await simRes.json();
  assert.equal(simData.mode, 'simulation');
  assert.match(simData.beforeOutput, /T0ken\/With\/Slash/);
  assert.doesNotMatch(simData.afterOutput, /T0ken\/With\/Slash/);

  // 2. Kiểm tra nhánh fallback chưa vá (phải làm lộ mật khẩu giả trong ERR_PROXY_INVALID_CONFIG)
  const vulnRes = await fetch(`${baseUrl}check-proxy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ proxyUrl: badPayload, mode: 'vulnerable' }),
  });
  assert.equal(vulnRes.status, 400);
  const vulnJson = await vulnRes.json();
  assert.equal(vulnJson.code, 'ERR_PROXY_INVALID_CONFIG');
  assert.equal(vulnJson.leaked, true);
  assert.match(vulnJson.message, /T0ken\/With\/Slash/);

  // 3. Kiểm tra bản vá (phải khử nhạy cảm credentials và trả HTTP 400 an toàn)
  const patchedRes = await fetch(`${baseUrl}check-proxy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ proxyUrl: badPayload, mode: 'patched' }),
  });
  assert.equal(patchedRes.status, 400);
  const patchedJson = await patchedRes.json();
  assert.equal(patchedJson.code, 'ERR_PROXY_INVALID_CONFIG');
  assert.equal(patchedJson.leaked, false);
  assert.doesNotMatch(patchedJson.message, /T0ken\/With\/Slash/);
  assert.match(patchedJson.message, /\[REDACTED\]@proxy\.corp\.local:3128/);
});
