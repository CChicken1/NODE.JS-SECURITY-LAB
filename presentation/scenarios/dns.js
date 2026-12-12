const samples = [
  {
    id: 'regular',
    label: 'Danh mục tháng 12',
    note: 'Nguồn đã đăng ký với đối tác An Phú.',
    hasControlCharacters: false,
    isRegisteredPartner: true,
    result: {
      tone: 'positive',
      status: 'Đã đồng bộ',
      summary: 'Đã nhập danh mục từ nguồn đối tác đã đăng ký.',
      fields: [['Nguồn', 'Đối tác An Phú'], ['Sản phẩm đã nhập', '18']],
    },
  },
  {
    id: 'review',
    label: 'Lô đối soát',
    note: 'Lô được gửi để đối soát danh mục.',
    hasControlCharacters: true,
    isRegisteredPartner: false,
  },
];

const rejected = {
  tone: 'positive',
  status: 'Đã từ chối',
  summary: 'Kiểm tra đầu vào phát hiện tên máy chủ không hợp lệ hoặc nguồn chưa đăng ký.',
  fields: [['Nguồn đã liên hệ', 'Không có'], ['Dữ liệu nội bộ trả về', 'Không có']],
};

function run(sample) {
  // Kiểm tra tên máy chủ và nguồn trước khi cho phép đồng bộ.
  if (sample.hasControlCharacters || !sample.isRegisteredPartner) {
    return rejected;
  }
  return sample.result;
}

module.exports = {
  display: {
    title: 'Đồng bộ đối tác',
    summary: 'Nhập danh mục sản phẩm từ đối tác vào không gian làm việc.',
    formTitle: 'Nguồn dữ liệu',
    label: 'Chọn lô dữ liệu',
    action: 'Đồng bộ danh mục',
    empty: 'Thông tin về lô dữ liệu sẽ hiển thị sau khi đồng bộ.',
  },
  notes: {
    title: 'CVE-2026-105482 · Phân giải DNS trong Node.js',
    cause: 'Ứng dụng có thể xác thực một tên máy chủ trong khi trình phân giải cũ đọc một tên ngắn hơn khi gặp byte NUL. Trong Relay, thuộc tính hasControlCharacters mô phỏng kết quả kiểm tra tên đầu vào.',
    file: 'presentation/scenarios/dns.js',
    advisory: 'https://nodejs.org/en/blog/vulnerability/october-2026-security-releases#dnsresolve-truncates-names-containing-nul-char-cve-2026-105482---high',
  },
  samples,
  run,
};
