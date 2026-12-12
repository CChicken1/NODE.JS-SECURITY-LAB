const samples = [
  {
    id: 'regular',
    label: 'Báo cáo vận hành tuần',
    note: 'Tài liệu được chia sẻ với nhóm vận hành.',
    ownerGroup: 'operations',
    result: {
      tone: 'positive',
      status: 'Đã mở tài liệu',
      summary: 'Tài liệu thuộc phạm vi truy cập của nhóm vận hành.',
      fields: [['Nhóm sở hữu', 'Vận hành'], ['Nội dung', 'Báo cáo tuần đã được phê duyệt.']],
    },
  },
  {
    id: 'review',
    label: 'Phiếu đối soát',
    note: 'Phiếu được gửi để rà soát số liệu.',
    ownerGroup: 'finance',
    result: {
      tone: 'warning',
      status: 'Truy cập ngoài quyền',
      summary: 'Một thành viên nhóm vận hành nhận được tài liệu thuộc nhóm khác.',
      fields: [['Nhóm sở hữu', 'Tài chính'], ['Trích đoạn mô phỏng', 'Dự toán quý sau đang chờ duyệt.']],
    },
  },
];

function run(sample) {
  // Phát lại kết quả đã ghi cho mẫu, gồm cả trường hợp tài liệu ngoài quyền.
  return sample.result;
}

module.exports = {
  display: {
    title: 'Kho tài liệu',
    summary: 'Xem tài liệu vận hành được chia sẻ với nhóm của bạn.',
    formTitle: 'Tài liệu vận hành',
    label: 'Chọn tài liệu',
    action: 'Mở tài liệu',
    empty: 'Thông tin tài liệu sẽ hiển thị tại đây.',
  },
  notes: {
    title: 'CVE-2026-106071 · Permission Model của Node.js',
    cause: 'Với cấu hình bị ảnh hưởng, phép so khớp wildcard trong Permission Model có thể cấp quyền thừa. Relay minh họa lớp phòng thủ ở ứng dụng bằng cách đối chiếu chủ sở hữu của bản ghi với nhóm đang đăng nhập.',
    file: 'presentation/scenarios/permissions.js',
    advisory: 'https://nodejs.org/en/blog/vulnerability/november-2026-security-releases#permission-model-filesystem-over-grant-via-wildcard-radix-lookup-cve-2026-106071---low',
  },
  samples,
  run,
};
