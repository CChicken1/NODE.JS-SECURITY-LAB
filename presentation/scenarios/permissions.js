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
  },
];

const viewerGroup = 'operations';
const rejected = {
  tone: 'positive',
  status: 'Đã từ chối',
  summary: 'Ứng dụng kiểm tra nhóm sở hữu và từ chối mở tài liệu.',
  fields: [['Tài liệu đã mở', 'Không có'], ['Dữ liệu nhóm khác trả về', 'Không có']],
};

function run(sample) {
  // Dùng nhóm của phiên mô phỏng để kiểm tra quyền trước khi mở tài liệu.
  if (sample.ownerGroup !== viewerGroup) {
    return rejected;
  }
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
