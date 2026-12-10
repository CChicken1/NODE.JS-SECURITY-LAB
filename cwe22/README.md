# Path Traversal (CWE-22)

Phần thực hành môn Bảo mật và an toàn thông tin về kiểm soát đường dẫn khi tải tài liệu. Người dùng chạy lần lượt ba bước và xem kết quả trong cùng một khung.

## Chạy với Node.js và Express

Cần Node.js 18 trở lên. Mở PowerShell tại thư mục `cwe22` rồi chạy:

```powershell
npm.cmd install
npm.cmd start
```

Mở `http://127.0.0.1:3000/cwe22/` và thao tác theo thứ tự trên trang.

1. **Xem điểm cá nhân** để xem phiếu điểm giả lập của SV001 trong `report.txt` từ API.
2. **Mô phỏng lộ điểm toàn lớp** để gọi API mô phỏng trên cùng website. API này trả HTTP 200 kèm bảng điểm giả lập cố định, không đọc `private/secret.txt` và không dùng tham số để chọn tệp.
3. **Kiểm chứng API đã vá** để xem mã HTTP thật của cả hai yêu cầu.

Khung kết quả đánh dấu **Máy chủ mô phỏng** ở bước 2 và **Phản hồi thật** của API tải tệp ở bước 3. Hai dòng **Yêu cầu** và **Phản hồi** cho biết API nào vừa được gọi và mã HTTP trả về. Phản hồi HTTP 200 của API mô phỏng là minh họa về dữ liệu có thể bị lộ.

Nếu chỉ cần xem trang và mô phỏng, hãy mở `page/index.html` trực tiếp trong trình duyệt. Nút tải dùng phiếu điểm tĩnh đi kèm ở chế độ này.

## Kiểm tra API đã vá

Trong trang chạy bằng Express, bấm **Kiểm chứng API đã vá**. `report.txt` dự kiến trả HTTP 200, còn `secret.txt` dự kiến trả HTTP 400. Bạn có thể mở `private/secret.txt` trong VS Code để xem dữ liệu giả lập của tệp nội bộ.

Chạy `npm.cmd test` tại thư mục `cwe22` để kiểm tra thêm yêu cầu chứa đường dẫn ra ngoài `public/` trong đề bài. Bài kiểm thử tự khởi động API đã vá trên một cổng cục bộ, xác nhận yêu cầu đó nhận HTTP 400, rồi kiểm tra `report.txt` vẫn nhận HTTP 200 và đúng nội dung. Phần đối chiếu trước khi vá trên website là mô phỏng.

Giữ cửa sổ máy chủ đang chạy và mở một cửa sổ PowerShell khác. Các lệnh sau in mã HTTP theo thứ tự `200`, `400`, `400`, `400`.

```powershell
curl.exe -sS -o NUL -w '%{http_code}\n' 'http://127.0.0.1:3000/cwe22/download?file=report.txt'
curl.exe -sS -o NUL -w '%{http_code}\n' 'http://127.0.0.1:3000/cwe22/download?file=secret.txt'
curl.exe -sS -o NUL -w '%{http_code}\n' 'http://127.0.0.1:3000/cwe22/download?file=report.txt&file=report.txt'
curl.exe -sS -o NUL -w '%{http_code}\n' 'http://127.0.0.1:3000/cwe22/download'
```

Trong `server.cjs`, API kiểm tra tham số bằng danh sách cho phép trước khi gọi `res.download()`. API dùng tên tệp đã đăng ký và thư mục gốc cố định. Giữ thư mục tài liệu dưới quyền quản lý của ứng dụng và giới hạn quyền ghi của tiến trình khác.

## Tích hợp vào trang chung

- Với website tĩnh, giữ cấu trúc thư mục và đặt liên kết từ trang chủ ở gốc kho tới `./cwe22/page/index.html`.
- Với website Express, thêm Express vào các gói phụ thuộc của ứng dụng nhóm nếu cần, rồi đặt đoạn sau trước phần xử lý 404. Ví dụ giả sử tệp máy chủ của nhóm nằm ở thư mục gốc và dùng CommonJS.

```js
app.get(/^\/cwe22$/, (_req, res) => res.redirect('/cwe22/'));
app.use('/cwe22', require('./cwe22/server.cjs'));
```

Với Express, liên kết trong trang chủ dùng `<a href="/cwe22/">Path Traversal (CWE-22)</a>`.

## Nộp qua nhánh Git

Trong kho Git của nhóm, chuyển tới nhánh gốc theo quy ước của nhóm và tạo nhánh cá nhân. Chép thư mục `cwe22` vào gốc kho, bỏ qua `node_modules`, rồi commit và đẩy nhánh. Các lệnh sau dùng tên nhánh gợi ý `feature/cwe22-path-traversal` và giả sử remote của nhóm là `origin`.

```powershell
git switch -c feature/cwe22-path-traversal
git add cwe22
git commit -m "Add CWE-22 Path Traversal learning module"
git push -u origin feature/cwe22-path-traversal
```

Gửi tên nhánh và đường dẫn liên kết tương ứng ở mục tích hợp cho nhóm trưởng.

## Tài liệu tham khảo

- [MITRE CWE-22](https://cwe.mitre.org/data/definitions/22.html)
- [OWASP Path Traversal](https://community.owasp.org/attacks/Path_Traversal)
- [Express 5 API](https://expressjs.com/en/5x/api/)
