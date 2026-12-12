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
    result: {
      tone: 'warning',
      status: 'Sai nguồn dữ liệu',
      summary: 'Thao tác đồng bộ trả về thông tin của một dịch vụ nội bộ.',
      fields: [['Nguồn trả về', 'Dịch vụ quản trị nội bộ'], ['Bản ghi mô phỏng', 'Trạng thái bảo trì: đang chuẩn bị']],
    },
  },
];

function run(sample) {
  // Phát lại kết quả đã ghi cho mẫu, gồm cả trường hợp trả sai nguồn.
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
