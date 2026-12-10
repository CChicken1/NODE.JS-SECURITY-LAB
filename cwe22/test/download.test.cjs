const assert = require('node:assert/strict');
const { once } = require('node:events');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { test } = require('node:test');
const express = require('express');
const cwe22 = require('../server.cjs');

test('Máy chủ trả dữ liệu mô phỏng riêng và API đã vá bảo vệ tệp nội bộ', async (t) => {
  const app = express().use('/cwe22', cwe22);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => {
    server.close();
    server.closeAllConnections?.();
  });
  await once(server, 'listening');

  const baseUrl = `http://127.0.0.1:${server.address().port}/cwe22/`;
  const preview = await fetch(`${baseUrl}simulation/before`);
  assert.equal(preview.status, 200);
  const previewData = await preview.json();
  assert.equal(previewData.mode, 'simulation');
  assert.match(previewData.sample, /SV001[\s\S]*SV002[\s\S]*SV003/);
  const otherPreview = await fetch(`${baseUrl}simulation/before?file=report.txt`);
  assert.deepEqual(await otherPreview.json(), previewData);

  const downloadUrl = `${baseUrl}download`;
  const outsideFile = path.posix.relative('public', 'private/secret.txt');
  const denied = await fetch(`${downloadUrl}?file=${outsideFile}`);
  assert.equal(denied.status, 400);
  assert.deepEqual(await denied.json(), {
    error: 'Hãy chọn tài liệu có trong danh sách cho phép.',
  });

  const report = await fetch(`${downloadUrl}?file=report.txt`);
  assert.equal(report.status, 200);
  assert.match(report.headers.get('content-disposition'), /attachment/);
  const expected = await readFile(path.join(__dirname, '../page/public/report.txt'), 'utf8');
  assert.equal(await report.text(), expected);
});
