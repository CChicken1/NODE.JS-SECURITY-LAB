const cve2026144275Simulation = Object.freeze({
  mode: 'simulation',
  vulnerableVersion: 'Node.js v22.23.5 (chưa vá)',
  patchedVersion: 'Node.js v22.24.0 (đã vá)',
  payload: 'svc-ci:T0ken/With/Slash@proxy.corp.local:3128',
  beforeOutput: [
    '=== Bước A — Gửi request để buộc Node.js parse proxy URL ===',
    'Mã lỗi: ERR_PROXY_INVALID_CONFIG',
    'Thông báo lỗi đầy đủ:',
    'Invalid proxy URL: svc-ci:T0ken/With/Slash@proxy.corp.local:3128',
    '',
    '=== Bước B — Kiểm tra credentials giả có lộ trong message không ===',
    '[CẢNH BÁO - LỖI XÁC NHẬN] Mật khẩu giả XUẤT HIỆN NGUYÊN VĂN trong thông báo lỗi!',
  ].join('\n'),
  afterOutput: [
    '=== Bước A — Gửi request để buộc Node.js parse proxy URL ===',
    'Mã lỗi: ERR_PROXY_INVALID_CONFIG',
    'Thông báo lỗi đầy đủ:',
    'Invalid proxy URL: [REDACTED]@proxy.corp.local:3128',
    '',
    '=== Bước B — Kiểm tra credentials giả có lộ trong message không ===',
    '[ĐÃ ĐƯỢC VÁ] Thông báo lỗi không chứa credentials giả.',
  ].join('\n'),
});

if (typeof module === 'object') {
  module.exports = cve2026144275Simulation;
}
