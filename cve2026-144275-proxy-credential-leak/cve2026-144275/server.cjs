const express = require('express');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const simulation = require('./page/simulation-data.js');

const router = express.Router();
const pageRoot = path.join(__dirname, 'page');
const publicRoot = path.join(pageRoot, 'public');

/**
 * Mô phỏng logic redactProxyUrl() TRƯỚC KHI VÁ (CVE-2026-144275):
 * Chỉ tìm credentials nằm giữa literal "//" và "@" mà không chứa dấu "/" ở giữa.
 * Khi thiếu scheme "http://" hoặc mật khẩu chứa ký tự "/", hàm bỏ qua và trả nguyên văn URL!
 */
function vulnerableRedactProxyUrl(rawUrl) {
  const schemeEnd = rawUrl.indexOf('//');
  if (schemeEnd === -1) {
    return rawUrl;
  }
  const atIndex = rawUrl.indexOf('@', schemeEnd + 2);
  if (atIndex === -1) {
    return rawUrl;
  }
  const userInfo = rawUrl.slice(schemeEnd + 2, atIndex);
  if (userInfo.includes('/')) {
    return rawUrl;
  }
  return `${rawUrl.slice(0, schemeEnd + 2)}[REDACTED]${rawUrl.slice(atIndex)}`;
}

/**
 * Logic khử nhạy cảm ĐÃ VÁ (an toàn):
 * Xử lý cả trường hợp thiếu scheme, chứa ký tự '/', '\', '?', '#', xuống dòng...
 * Không bao giờ để lọt phần userinfo trước ký tự '@' cuối cùng của authority.
 */
function patchedRedactProxyUrl(rawUrl) {
  const sanitized = String(rawUrl).replace(/[\r\n]+/g, '');
  const atIndex = sanitized.lastIndexOf('@');
  if (atIndex === -1) {
    return sanitized;
  }
  const schemeMatch = sanitized.match(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//);
  const prefix = schemeMatch ? schemeMatch[0] : '';
  const hostPart = sanitized.slice(atIndex);
  return `${prefix}[REDACTED]${hostPart}`;
}

function buildProxyError(rawUrl, mode) {
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.hostname || (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')) {
      throw new TypeError('Invalid proxy protocol or host');
    }
    return {
      ok: true,
      message: `Cấu hình proxy hợp lệ: ${parsed.protocol}//[REDACTED]@${parsed.host}`,
    };
  } catch {
    const safeDisplay = mode === 'patched'
      ? patchedRedactProxyUrl(rawUrl)
      : vulnerableRedactProxyUrl(rawUrl);
    return {
      ok: false,
      code: 'ERR_PROXY_INVALID_CONFIG',
      message: `Invalid proxy URL: ${safeDisplay}`,
    };
  }
}

router.use(express.json());

router.get(['/', '/index.html'], async (_req, res) => {
  const template = await readFile(path.join(pageRoot, 'index.html'), 'utf8');
  const page = template.replace('<html lang="vi">', '<html lang="vi" data-delivery="api">');
  res.set('Cache-Control', 'no-cache').type('html').send(page);
});

router.get('/simulation/before', (_req, res) => {
  res.set('Cache-Control', 'no-store').json(simulation);
});

router.get('/guide', (_req, res) => {
  return res.download('config-guide.txt', {
    root: publicRoot,
    dotfiles: 'deny',
    acceptRanges: false,
  });
});

/**
 * Endpoint kiểm tra trực tiếp logic parse & redact proxy URL:
 * - mode = "vulnerable": mô phỏng nhánh fallback lỗi của CVE-2026-144275
 * - mode = "patched": chạy bộ lọc đã vá, đảm bảo redact credentials trước khi ném ERR_PROXY_INVALID_CONFIG
 */
router.post('/check-proxy', (req, res) => {
  const proxyUrl = typeof req.body?.proxyUrl === 'string' ? req.body.proxyUrl : '';
  const mode = req.body?.mode === 'vulnerable' ? 'vulnerable' : 'patched';

  if (!proxyUrl.trim()) {
    return res.status(400).json({ error: 'Vui lòng cung cấp chuỗi proxyUrl để kiểm thử.' });
  }

  const result = buildProxyError(proxyUrl, mode);
  const leaked = result.message.includes('T0ken/With/Slash') || result.message.includes('svc-ci:');

  if (result.ok) {
    return res.status(200).json({
      mode,
      status: 'VALID',
      leaked: false,
      message: result.message,
    });
  }

  return res.status(400).json({
    mode,
    code: result.code,
    leaked,
    message: result.message,
  });
});

/**
 * Endpoint chạy PoC thực tế bằng fetch() của chính tiến trình Node.js hiện tại
 * (kích hoạt NODE_USE_ENV_PROXY=1 như trong script poc.js của báo cáo).
 */
router.post('/run-native-poc', async (req, res) => {
  const proxyUrl = typeof req.body?.proxyUrl === 'string' && req.body.proxyUrl.trim()
    ? req.body.proxyUrl.trim()
    : 'svc-ci:T0ken/With/Slash@proxy.corp.local:3128';

  const prevEnvProxy = process.env.NODE_USE_ENV_PROXY;
  const prevHttpProxy = process.env.http_proxy;
  const prevUpperHttpProxy = process.env.HTTP_PROXY;

  process.env.NODE_USE_ENV_PROXY = '1';
  process.env.http_proxy = proxyUrl;
  process.env.HTTP_PROXY = proxyUrl;

  try {
    await fetch('https://example.invalid/');
    return res.status(200).json({
      nodeVersion: process.version,
      code: 'NONE',
      leaked: false,
      message: '[KHÔNG MONG ĐỢI] Request thành công, không ném lỗi cấu hình proxy.',
    });
  } catch (err) {
    const code = err?.code || err?.cause?.code || 'ERR_PROXY_INVALID_CONFIG';
    const msg = String((err && err.cause && err.cause.message) || err.message || err);
    const leaked = msg.includes('T0ken/With/Slash') || msg.includes('svc-ci');
    return res.status(200).json({
      nodeVersion: process.version,
      code,
      leaked,
      message: msg,
    });
  } finally {
    if (prevEnvProxy === undefined) delete process.env.NODE_USE_ENV_PROXY;
    else process.env.NODE_USE_ENV_PROXY = prevEnvProxy;

    if (prevHttpProxy === undefined) delete process.env.http_proxy;
    else process.env.http_proxy = prevHttpProxy;

    if (prevUpperHttpProxy === undefined) delete process.env.HTTP_PROXY;
    else process.env.HTTP_PROXY = prevUpperHttpProxy;
  }
});

router.use(express.static(pageRoot, { redirect: false, dotfiles: 'deny' }));

if (require.main === module) {
  const app = express();
  app.get('/', (_req, res) => res.redirect('/cve2026-144275/'));
  app.get(/^\/cve2026-144275$/, (_req, res) => res.redirect('/cve2026-144275/'));
  app.use('/cve2026-144275', router);
  const port = process.env.PORT ?? 3000;
  app.listen(port, '127.0.0.1', () => {
    console.log(`Trang CVE-2026-144275: http://127.0.0.1:${port}/cve2026-144275/`);
  });
}

module.exports = router;
