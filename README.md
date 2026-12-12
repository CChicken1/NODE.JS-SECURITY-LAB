# Relay — Node.js Security Lab

Hai nhánh trình chiếu dùng cùng giao diện và cùng bộ dữ liệu mẫu. Bản chưa vá trả về kết quả mô phỏng sự cố. Bản vá áp dụng các bước kiểm tra tương ứng ở máy chủ Node.js trên dữ liệu mẫu.

| Nhánh | Địa chỉ sau khi chạy `npm start` |
| --- | --- |
| `bun/lab-unpatched` | [Bản chưa vá](http://127.0.0.1:3100) |
| `bun/lab-patched` | [Bản vá](http://127.0.0.1:3101) |

## Trình chiếu

1. Mở cùng một công cụ ở cả hai bản. Dùng mẫu bình thường để kiểm tra thao tác hợp lệ hoạt động ở cả hai.
2. Chọn mẫu đối soát ở cả hai bản và chạy lại thao tác. Bản chưa vá cho thấy hậu quả mô phỏng, còn bản vá từ chối mẫu đó.
3. Mở **Xem nguyên nhân và mã xử lý**. Phần này hiện mã CVE, đường dẫn file và hàm `run` đang chạy trên phiên bản bạn mở.

| Công cụ | Mẫu bình thường | Mẫu đối soát | File trên cả hai nhánh |
| --- | --- | --- | --- |
| Đồng bộ đối tác | Danh mục tháng 12 | Lô đối soát | [dns.js](presentation/scenarios/dns.js) |
| Kênh trực tiếp | Tiến độ xử lý đơn hàng | Kênh đối soát | [websocket.js](presentation/scenarios/websocket.js) |
| Kho tài liệu | Báo cáo vận hành tuần | Phiếu đối soát | [permissions.js](presentation/scenarios/permissions.js) |

## Mở hai phiên bản cạnh nhau

Từ thư mục dự án, chạy bản chưa vá trong terminal đầu tiên.

```powershell
git switch bun/lab-unpatched
npm start
```

Trong terminal thứ hai, tạo thư mục làm việc cho bản vá rồi chạy bản đó.

```powershell
git worktree add ../NODE.JS-SECURITY-LAB-patched bun/lab-patched
Set-Location ../NODE.JS-SECURITY-LAB-patched
npm start
```

Đối chiếu mã xử lý ở ba file bằng lệnh sau.

```powershell
git diff bun/lab-unpatched..bun/lab-patched -- presentation/scenarios
```
