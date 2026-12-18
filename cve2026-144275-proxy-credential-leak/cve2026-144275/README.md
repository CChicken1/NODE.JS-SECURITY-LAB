# Rò rỉ thông tin xác thực Proxy qua ERR_PROXY_INVALID_CONFIG (CVE-2026-144275 · CWE-209)

Phần thực hành môn Bảo mật và an toàn thông tin tái hiện lỗ hổng rò rỉ thông tin xác thực (credentials) trong nhánh fallback của hàm `redactProxyUrl()` trên Node.js khi gặp URL proxy không hợp lệ.

## Cấu trúc thư mục

- `server.cjs`: Máy chủ Express cung cấp giao diện thực hành, API mô phỏng nhánh lỗi/bản vá (`POST /check-proxy`) và API chạy PoC `fetch()` trực tiếp trên runtime Node.js (`POST /run-native-poc`).
- `page/`: Giao diện web 3 bước tương tác trực quan (`index.html`, `demo.js`, `style.css`, `simulation-data.js`) và tài liệu hướng dẫn cấu hình (`public/config-guide.txt`).
- `private/proxy.env.example`: Mẫu cấu hình biến môi trường proxy giả lập dùng để kiểm thử.
- `test/proxy-leak.test.cjs`: Bộ kiểm thử tự động bằng `node:test` đối chiếu kết quả trước và sau khi vá.

## Chạy với Node.js và Express

Cần Node.js 18 trở lên (để quan sát hành vi lỗi gốc trên runtime thật, sử dụng Node.js `< 22.24.0`, `< 24.24.0` hoặc `< 26.15.0`). Mở PowerShell tại thư mục `cve2026-144275` rồi chạy:

```powershell
npm.cmd install
npm.cmd start
```

Mở `http://127.0.0.1:3000/cve2026-144275/` và thao tác lần lượt theo 3 bước trên trang:

1. **Cấu hình proxy hợp lệ**: Kiểm thử URL đúng chuẩn WHATWG URL (`http://svc-ci:T0ken%2FWith%2FSlash@proxy.corp.local:3128`) để xác nhận credentials được ẩn an toàn.
2. **Tái hiện lỗi nhánh fallback**: Gửi URL thiếu scheme và chứa `/` chưa mã hoá (`svc-ci:T0ken/With/Slash@proxy.corp.local:3128`), xác nhận mật khẩu giả bị in nguyên văn trong `ERR_PROXY_INVALID_CONFIG`.
3. **Kiểm chứng bản vá & PoC Node.js**: Đối chiếu kết quả sau khi vá `redactProxyUrl()` và chạy trực tiếp `fetch()` với `NODE_USE_ENV_PROXY=1` trên phiên bản Node.js đang chạy máy chủ.

## Chạy kiểm thử tự động & kiểm tra bằng curl

Chạy bộ test tích hợp:

```powershell
npm.cmd test
```

Hoặc kiểm tra nhanh qua `curl.exe` khi máy chủ đang chạy:

```powershell
curl.exe -sS -X POST "http://127.0.0.1:3000/cve2026-144275/check-proxy" -H "Content-Type: application/json" -d "{\"proxyUrl\":\"svc-ci:T0ken/With/Slash@proxy.corp.local:3128\",\"mode\":\"vulnerable\"}"
curl.exe -sS -X POST "http://127.0.0.1:3000/cve2026-144275/check-proxy" -H "Content-Type: application/json" -d "{\"proxyUrl\":\"svc-ci:T0ken/With/Slash@proxy.corp.local:3128\",\"mode\":\"patched\"}"
```

## Tích hợp vào trang chung

Đặt thư mục `cve2026-144275` vào gốc kho lưu trữ chung của nhóm và gắn route trước phần xử lý 404:

```js
app.get(/^\/cve2026-144275$/, (_req, res) => res.redirect('/cve2026-144275/'));
app.use('/cve2026-144275', require('./cve2026-144275/server.cjs'));
```

Liên kết trên trang chủ: `<a href="/cve2026-144275/">Rò rỉ Proxy Credentials (CVE-2026-144275)</a>`.

## Tài liệu tham khảo

- [MITRE CWE-209: Generation of Error Message Containing Sensitive Information](https://cwe.mitre.org/data/definitions/209.html)
- [Node.js Security Releases (CVE-2026-144275)](https://nodejs.org/en/blog/vulnerability)
