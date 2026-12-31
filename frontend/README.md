# Group 5 Frontend

Frontend React/Vite này chạy riêng và gọi backend qua HTTP API. Backend phải được clone/chạy riêng.

## Giao diện theo vai trò

- **Owner:** xem tổng quan, số góp ý được tự động gắn chủ đề/chưa gắn chủ đề, phân bố theo chủ đề và mở danh sách góp ý đã lọc. Độ chính xác classifier chưa được hiển thị vì backend chưa cung cấp số đo trên bộ câu mẫu đã gắn nhãn.
- **Ban quản lý:** xem toàn bộ góp ý cùng thời gian gửi và chủ đề.
- **Thực tập sinh:** gửi góp ý ẩn danh qua form.

Mở trang Owner trực tiếp tại `http://localhost:5173/owner`. Các giao diện còn lại nằm tại `/management` và `/intern`; trang gốc `/` là bộ chọn. Đăng nhập và phân quyền phía máy chủ hiện chưa được cài đặt, nên các đường dẫn này chỉ chọn giao diện.

## Mức ưu tiên trên thẻ góp ý (SCRUM-102)

Danh sách ở `/management` và `/owner` hiển thị mức ưu tiên do API trả về:
**Cao** (chấm đỏ), **Trung bình** (chấm vàng), **Thấp** (chấm xám), không có tiền tố “Ưu tiên:”.
API vẫn dùng giá trị `high`, `medium`, `low`.
Nhãn luôn có chữ để không phụ thuộc vào màu.
Nếu `priority` bị thiếu hoặc không hợp lệ, thẻ hiển thị **Chưa xác định**
với màu trung tính. Frontend không tự suy đoán mức ưu tiên từ nội dung.

Nhãn dùng chung cho danh sách đầy đủ và danh sách lọc theo chủ đề; không thay đổi
thứ tự góp ý. Chức năng sắp xếp thuộc SCRUM-103.

Kiểm tra bằng `npm test` và `npm run build` trong thư mục `frontend`. Khi kiểm tra
giao diện, dùng dữ liệu có đủ ba mức ưu tiên và một góp ý thiếu `priority`, mở
cả `/management` và `/owner`, lọc theo chủ đề và kiểm tra trên màn hình hẹp.

## Yêu cầu

- Node.js 20.19+ hoặc 22.12+ (theo yêu cầu Vite 7)
- npm
- Backend API đang chạy, có các endpoint:
  - `POST /api/v1/feedbacks` để gửi góp ý
  - `GET /api/v1/topics` để tải lựa chọn chủ đề
  - `GET /api/v1/feedbacks` để xem tất cả góp ý
  - `GET /api/v1/feedbacks/by-topic?topic=<topic>` để lọc góp ý

Endpoint lọc trả về `{ "items": [...], "count": 0 }`. Frontend dùng `count` này
để hiển thị số lượng; với danh sách tất cả, số lượng được tính từ mảng trả về.

## Chạy trên máy thành viên

Mở terminal tại thư mục repo frontend:

```powershell
git clone <FRONTEND_REPOSITORY_URL>
cd <FRONTEND_REPOSITORY_FOLDER>
npm install
Copy-Item .env.example .env
```

Mở `.env` và đặt URL backend mà máy này truy cập được:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Nếu backend chạy trên máy khác, thay `localhost` bằng IP/tên host backend, ví dụ:

```env
VITE_API_BASE_URL=http://192.168.1.25:8000
```

Sau đó chạy frontend:

```powershell
npm run dev
```

Mở URL Vite in ra terminal (thường là `http://localhost:5173`). Sau khi đổi `.env`, dừng và chạy lại `npm run dev`.

## Chạy backend riêng

Trong terminal khác, tại repo backend:

```powershell
git clone <BACKEND_REPOSITORY_URL>
cd <BACKEND_REPOSITORY_FOLDER>
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend repo cần có `requirements.txt` và module `app.main:app`; nếu tên module hoặc lệnh chạy khác, dùng hướng dẫn của repo backend. Cho phép cổng 8000 qua firewall khi frontend ở máy khác. Backend cũng cần bật CORS cho origin của frontend, thường là `http://localhost:5173`.

## Kiểm tra kết nối

Kiểm tra health endpoint (nếu backend cung cấp):

```powershell
Invoke-RestMethod http://localhost:8000/health
```

Kiểm tra API tạo góp ý:

```powershell
$body = @{ content = 'Đây là góp ý kiểm tra kết nối API' } | ConvertTo-Json
Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/feedbacks' -Method Post -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body))
```

API dự kiến chấp nhận `content` từ 10 đến 1.000 ký tự. Database và cách khởi tạo schema thuộc repo backend; frontend không kết nối PostgreSQL trực tiếp.
