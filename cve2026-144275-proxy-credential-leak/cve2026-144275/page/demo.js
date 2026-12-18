const live = document.documentElement.dataset.delivery === 'api';
const checkProxyUrl = 'check-proxy';
const nativePocUrl = 'run-native-poc';
const stepButtons = [...document.querySelectorAll('[data-step]')];
const title = document.getElementById('result-title');
const description = document.getElementById('result-description');
const body = document.getElementById('result-body');
const nextButton = document.getElementById('next-step');
const mode = document.getElementById('result-mode');
const exchange = document.getElementById('result-exchange');
const request = document.getElementById('result-request');
const response = document.getElementById('result-response');
const proxyInput = document.getElementById('proxy-input');

document.getElementById('static-note').hidden = live;
if (live) {
  document.getElementById('download').href = 'guide';
}

function describePost(relativeUrl) {
  const url = new URL(relativeUrl, document.baseURI);
  return `POST ${url.pathname}`;
}

function showExchange(kind, label, sent, received) {
  mode.dataset.kind = kind;
  mode.textContent = label;
  mode.hidden = false;
  request.textContent = sent;
  response.textContent = received;
  exchange.hidden = false;
}

async function runStep(button) {
  const step = button.dataset.step;
  const next = stepButtons[stepButtons.indexOf(button) + 1];
  const moveFocus = document.activeElement === nextButton;
  const currentPayload = proxyInput.value.trim() || 'svc-ci:T0ken/With/Slash@proxy.corp.local:3128';

  for (const choice of stepButtons) {
    choice.disabled = true;
    if (choice === button) {
      choice.setAttribute('aria-current', 'step');
    } else {
      choice.removeAttribute('aria-current');
    }
  }
  nextButton.hidden = true;
  body.hidden = true;
  exchange.hidden = true;
  mode.hidden = true;

  try {
    switch (step) {
      case 'normal': {
        title.textContent = 'Cấu hình proxy hợp lệ (Chuẩn WHATWG URL)';
        const validUrl = 'http://svc-ci:T0ken%2FWith%2FSlash@proxy.corp.local:3128';
        if (!live) {
          showExchange('simulation', 'Mô phỏng tĩnh', validUrl, 'HTTP 200 · Credentials đã ẩn');
          description.textContent = 'Khi có đủ scheme http:// và ký tự / được mã hoá (%2F), URL được parse chuẩn và ẩn mật khẩu.';
          body.textContent = 'Cấu hình proxy hợp lệ: http://[REDACTED]@proxy.corp.local:3128';
          body.hidden = false;
          break;
        }
        description.textContent = 'Đang gửi URL proxy hợp lệ tới máy chủ…';
        showExchange('live', 'Phản hồi thật', `${describePost(checkProxyUrl)} (valid URL)`, 'Đang chờ máy chủ…');
        const res = await fetch(checkProxyUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ proxyUrl: validUrl, mode: 'patched' }),
        });
        const data = await res.json();
        response.textContent = `HTTP ${res.status} · leaked: ${data.leaked}`;
        description.textContent = 'URL hợp lệ có đầy đủ scheme và percent-encoding nên thông tin xác thực được ẩn an toàn.';
        body.textContent = data.message;
        body.hidden = false;
        break;
      }
      case 'exploit': {
        title.textContent = 'Tái hiện lỗi nhánh fallback (Trước khi vá)';
        if (!live) {
          showExchange('danger', 'Mô phỏng bản chưa vá', currentPayload, 'ERR_PROXY_INVALID_CONFIG · LỘ MẬT KHẨU');
          description.textContent = 'Thiếu scheme http:// và chứa dấu "/" chưa mã hoá khiến redactProxyUrl() bỏ qua bước ẩn mật khẩu.';
          body.textContent = cve2026144275Simulation.beforeOutput;
          body.hidden = false;
          break;
        }
        description.textContent = 'Đang kiểm thử nhánh fallback của redactProxyUrl() chưa vá…';
        showExchange('danger', 'Mô phỏng logic chưa vá', `${describePost(checkProxyUrl)} (mode: vulnerable)`, 'Đang chờ máy chủ…');
        const res = await fetch(checkProxyUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ proxyUrl: currentPayload, mode: 'vulnerable' }),
        });
        const data = await res.json();
        response.textContent = `${data.code} → HTTP ${res.status} · Lộ credentials: ${data.leaked ? 'CÓ' : 'KHÔNG'}`;
        description.textContent = data.leaked
          ? '[CẢNH BÁO - LỖI XÁC NHẬN] Mật khẩu giả xuất hiện nguyên văn trong thông báo ERR_PROXY_INVALID_CONFIG!'
          : 'Không phát hiện chuỗi mật khẩu giả trong thông báo lỗi.';
        body.textContent = [
          `Payload đầu vào : ${currentPayload}`,
          `Mã lỗi trả về   : ${data.code}`,
          `Thông báo lỗi   : ${data.message}`,
          `Trạng thái CWE  : ${data.leaked ? 'LỘ THÔNG TIN XÁC THỰC (CWE-209)' : 'AN TOÀN'}`,
        ].join('\n');
        body.hidden = false;
        break;
      }
      case 'verification': {
        title.textContent = 'Kiểm chứng bản vá & PoC Node.js thực tế';
        if (!live) {
          showExchange('simulation', 'Mô phỏng bản đã vá', currentPayload, 'ERR_PROXY_INVALID_CONFIG · ĐÃ KHỬ NHẠY CẢM');
          description.textContent = 'Mở trang qua máy chủ Express để chạy cả logic đã vá lẫn PoC fetch() trực tiếp trên runtime Node.js.';
          body.textContent = cve2026144275Simulation.afterOutput;
          body.hidden = false;
          break;
        }
        description.textContent = 'Đang đối chiếu hàm đã vá và chạy PoC fetch() trên runtime Node.js hiện tại…';
        showExchange(
          'live',
          'Phản hồi thật',
          `${describePost(checkProxyUrl)} (mode: patched)
${describePost(nativePocUrl)} (NODE_USE_ENV_PROXY=1)`,
          'Đang chờ máy chủ…'
        );
        const [patchedRes, nativeRes] = await Promise.all([
          fetch(checkProxyUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ proxyUrl: currentPayload, mode: 'patched' }),
          }),
          fetch(nativePocUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ proxyUrl: currentPayload }),
          }),
        ]);
        const patchedData = await patchedRes.json();
        const nativeData = await nativeRes.json();
        response.textContent = `Bản vá logic → ${patchedData.code} (Lộ: ${patchedData.leaked ? 'CÓ' : 'KHÔNG'})
Runtime ${nativeData.nodeVersion} → ${nativeData.code} (Lộ: ${nativeData.leaked ? 'CÓ' : 'KHÔNG'})`;
        description.textContent = !patchedData.leaked
          ? 'Bản vá đã khử toàn bộ credentials trước dấu @, ngăn chặn rò rỉ qua log lỗi.'
          : 'Cần kiểm tra lại bộ lọc redactProxyUrl().';
        body.textContent = [
          '1) KẾT QUẢ HÀM REDACT ĐÃ VÁ:',
          `   Message : ${patchedData.message}`,
          `   Kết luận: ${patchedData.leaked ? '[LỖI] Vẫn lộ mật khẩu' : '[ĐÃ ĐƯỢC VÁ] Không chứa credentials giả'}`,
          '',
          `2) KẾT QUẢ CHẠY POC TRỰC TIẾP TRÊN RUNTIME (${nativeData.nodeVersion}):`,
          `   Mã lỗi  : ${nativeData.code}`,
          `   Message : ${nativeData.message}`,
          `   Kết luận: ${nativeData.leaked ? '[CẢNH BÁO] Runtime hiện tại chưa vá CVE-2026-144275!' : '[AN TOÀN] Runtime hiện tại không làm lộ mật khẩu giả.'}`,
        ].join('\n');
        body.hidden = false;
        break;
      }
    }
  } catch {
    if (!exchange.hidden) response.textContent = 'Không đọc được dữ liệu phản hồi.';
    description.textContent = 'Không nhận được phản hồi. Hãy kiểm tra máy chủ rồi bấm lại bước này.';
  } finally {
    for (const choice of stepButtons) {
      choice.disabled = false;
    }
    if (moveFocus) button.focus();
  }

  if (next) {
    nextButton.textContent = `Sang bước ${stepButtons.indexOf(next) + 1}`;
    nextButton.onclick = () => runStep(next);
    nextButton.hidden = false;
  }
}

for (const button of stepButtons) {
  button.addEventListener('click', () => runStep(button));
}
