const samples = [
  {
    id: 'regular',
    label: 'Tiến độ xử lý đơn hàng',
    note: 'Kênh cập nhật của nhóm vận hành.',
    origin: 'https://relay.example',
    route: '/events/orders',
    result: {
      tone: 'positive',
      status: 'Đã kết nối',
      summary: 'Kênh đã đăng ký gửi bản cập nhật mới nhất.',
      fields: [['Nhà cung cấp', 'Vận hành đơn hàng'], ['Cập nhật gần nhất', '12 đơn đang xử lý']],
    },
  },
  {
    id: 'review',
    label: 'Kênh đối soát',
    note: 'Kênh dùng trong phiên đối soát dữ liệu.',
    origin: 'https://monitoring.example',
    route: '/events/monitoring',
  },
];

const workerOrigin = 'https://relay.example';
const allowedRoutes = new Set(['/events/orders']);
const rejected = {
  tone: 'positive',
  status: 'Đã từ chối',
  summary: 'Đích kết nối nằm ngoài origin hoặc tuyến được cấu hình.',
  fields: [['Đích đã kết nối', 'Không có'], ['Dữ liệu nội bộ trả về', 'Không có']],
};

function run(sample) {
  // Xác thực origin và tuyến đích trước khi cho phép mở kênh.
  if (sample.origin !== workerOrigin || !allowedRoutes.has(sample.route)) {
    return rejected;
  }
  return sample.result;
}

module.exports = {
  display: {
    title: 'Kênh trực tiếp',
    summary: 'Kết nối kênh cập nhật để theo dõi tiến độ vận hành.',
    formTitle: 'Kết nối kênh',
    label: 'Chọn kênh cập nhật',
    action: 'Mở kênh',
    empty: 'Trạng thái kết nối sẽ hiển thị tại đây.',
  },
  notes: {
    title: 'CVE-2026-44578 · WebSocket Upgrade trong Next.js',
    cause: 'Trên một số bản Next.js tự triển khai, máy chủ có thể chuyển tiếp yêu cầu WebSocket Upgrade đến đích ngoài dự kiến. Relay biểu diễn đích bằng origin và tuyến kết nối của bản ghi mẫu.',
    file: 'presentation/scenarios/websocket.js',
    advisory: 'https://github.com/vercel/next.js/security/advisories/GHSA-c4j6-fc7j-m34r',
  },
  samples,
  run,
};
