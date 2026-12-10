const express = require('express');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const simulation = require('./page/simulation-data.js');

const router = express.Router();
const pageRoot = path.join(__dirname, 'page');
const documentRoot = path.join(pageRoot, 'public');
const allowedDocuments = new Map([['report.txt', 'report.txt']]);

router.get(['/', '/index.html'], async (_req, res) => {
  const template = await readFile(path.join(pageRoot, 'index.html'), 'utf8');
  const page = template.replace('<html lang="vi">', '<html lang="vi" data-delivery="api">');
  res.set('Cache-Control', 'no-cache').type('html').send(page);
});

router.get('/simulation/before', (_req, res) => {
  res.set('Cache-Control', 'no-store').json(simulation);
});

router.get('/download', (req, res) => {
  const { file } = req.query;
  if (typeof file !== 'string' || !allowedDocuments.has(file)) {
    return res.status(400).json({ error: 'Hãy chọn tài liệu có trong danh sách cho phép.' });
  }

  return res.download(allowedDocuments.get(file), {
    root: documentRoot,
    dotfiles: 'deny',
    acceptRanges: false,
  }, (error) => {
    if (!error) return;
    if (res.headersSent) {
      res.destroy();
      return;
    }
    res.removeHeader('Content-Disposition');
    if (error.status === 404) {
      res.status(404).json({ error: 'Tài liệu hiện không có sẵn.' });
      return;
    }
    res.status(500).json({ error: 'Không thể tải tài liệu.' });
  });
});

router.use(express.static(pageRoot, { redirect: false, dotfiles: 'deny' }));

if (require.main === module) {
  const app = express();
  app.get('/', (_req, res) => res.redirect('/cwe22/'));
  app.get(/^\/cwe22$/, (_req, res) => res.redirect('/cwe22/'));
  app.use('/cwe22', router);
  const port = process.env.PORT ?? 3000;
  app.listen(port, '127.0.0.1', () => {
    console.log(`Trang CWE-22: http://127.0.0.1:${port}/cwe22/`);
  });
}

module.exports = router;
