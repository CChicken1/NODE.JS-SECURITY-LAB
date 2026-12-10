const live = document.documentElement.dataset.delivery === 'api';
const reportUrl = 'download?file=report.txt';
const secretUrl = 'download?file=secret.txt';
const simulationUrl = 'simulation/before';
const stepButtons = [...document.querySelectorAll('[data-step]')];
const title = document.getElementById('result-title');
const description = document.getElementById('result-description');
const body = document.getElementById('result-body');
const nextButton = document.getElementById('next-step');
const mode = document.getElementById('result-mode');
const exchange = document.getElementById('result-exchange');
const request = document.getElementById('result-request');
const response = document.getElementById('result-response');

document.getElementById('static-note').hidden = live;
if (live) {
  document.getElementById('download').href = reportUrl;
}

function describeGet(relativeUrl) {
  const url = new URL(relativeUrl, document.baseURI);
  return `GET ${url.pathname}${url.search}`;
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
      case 'public': {
        title.textContent = 'Phiếu điểm cá nhân';
        if (!live) {
          description.textContent = 'Bấm Tải phiếu điểm cá nhân để mở tệp mẫu đi kèm.';
          break;
        }
        description.textContent = 'Đang yêu cầu report.txt từ máy chủ…';
        showExchange('live', 'Phản hồi thật', describeGet(reportUrl), 'Đang chờ máy chủ…');
        const report = await fetch(reportUrl, { cache: 'no-store' });
        response.textContent = `report.txt → HTTP ${report.status}`;
        description.textContent = report.ok
          ? 'Máy chủ trả nội dung phiếu điểm cá nhân.'
          : 'Máy chủ từ chối hoặc gặp lỗi khi đọc phiếu điểm.';
        if (report.ok) {
          body.textContent = await report.text();
          body.hidden = false;
        }
        break;
      }
      case 'simulation': {
        title.textContent = 'Mô phỏng trước khi vá';
        description.textContent = 'Bảng điểm mẫu minh họa dữ liệu có thể bị lộ trước khi vá. API mô phỏng trả dữ liệu cố định và không đọc secret.txt.';
        if (live) {
          showExchange('simulation', 'Máy chủ mô phỏng', describeGet(simulationUrl), 'Đang lấy dữ liệu mô phỏng…');
          const preview = await fetch(simulationUrl, { cache: 'no-store' });
          response.textContent = `HTTP ${preview.status} · API mô phỏng`;
          if (!preview.ok) {
            description.textContent = 'Máy chủ không trả được dữ liệu mô phỏng.';
            break;
          }
          const previewData = await preview.json();
          body.textContent = previewData.sample;
        } else {
          showExchange('simulation', 'Mô phỏng trong trình duyệt', 'Dùng bảng điểm mẫu đi kèm.', 'HTTP 200 là kết quả giả định.');
          body.textContent = cwe22Simulation.sample;
        }
        body.hidden = false;
        break;
      }
      case 'verification': {
        title.textContent = 'Kết quả kiểm chứng bản vá';
        if (!live) {
          description.textContent = 'Hãy mở bài thực hành qua máy chủ Express để chạy bước này.';
          break;
        }
        description.textContent = 'Đang gửi hai yêu cầu đến máy chủ…';
        showExchange('live', 'Phản hồi thật', `${describeGet(reportUrl)}\n${describeGet(secretUrl)}`, 'Đang chờ máy chủ…');
        const [report, secret] = await Promise.all([
          fetch(reportUrl, { cache: 'no-store' }),
          fetch(secretUrl, { cache: 'no-store' }),
        ]);
        response.textContent = `report.txt → HTTP ${report.status}\nsecret.txt → HTTP ${secret.status}`;
        description.textContent = report.status === 200 && secret.status === 400
          ? 'Bản vá hoạt động: phiếu điểm cá nhân mẫu tải được, còn bảng điểm toàn lớp bị chặn.'
          : 'Kết quả khác mong đợi. Hãy kiểm tra máy chủ Express.';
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
