# CWE-22 · Bảo vệ bảng điểm sinh viên

Bài thực hành so sánh hai máy chủ HTTP trên localhost. Bản trước vá mô phỏng việc vượt thư mục bằng năm tình huống cố định. Bản sau vá chỉ cung cấp hai tài liệu công khai trong danh sách cho phép.

## Chạy demo

Dùng Node.js 24. Không cần cài thêm thư viện. Trên Windows, mở Demo.cmd trong thư mục CWE22. Để mở thủ công, chạy các lệnh sau từ thư mục gốc của kho rồi truy cập hai địa chỉ in trong terminal.

~~~sh
cd CWE22
node launch.js --no-open
~~~

Giữ terminal mở trong lúc demo. Nhấn Ctrl+C để dừng các máy chủ vừa khởi động.

## Quan sát kết quả

Mở F12 → Network, chọn cùng một tài liệu ở hai tab rồi xem yêu cầu download và nội dung Response.

| Tài liệu | Trước vá | Sau vá |
|---|---|---|
| Cách tính điểm và lịch phúc khảo | 200 | 200 |
| Bảng điểm và hồ sơ xét lại | 200, có dữ liệu mẫu | 403, chỉ có thông báo từ chối |
| Tệp ngoài danh sách và không tồn tại | 404 | 403 |

Chỉ dùng dữ liệu hư cấu. Bản trước vá trả các CSV mẫu và trang ngoại tuyến Truoc-va.html chứa bản sao dữ liệu. Không nhập thông tin cá nhân thật.

## Kiểm thử

Chạy trong thư mục CWE22.

~~~sh
node test.js
node lab-test.js
~~~
