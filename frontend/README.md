# Group 5 Frontend

Frontend React/Vite này chạy riêng và gọi backend qua HTTP API. Backend phải được clone/chạy riêng.

## Giao diện theo vai trò

- **Owner:** xem tổng quan dữ liệu hiện có, chọn chủ đề để tải góp ý tương ứng. Tỷ lệ chính xác chưa được hiển thị vì backend chưa cung cấp API đo trên bộ câu mẫu đã gắn nhãn.
- **Ban quản lý:** xem toàn bộ góp ý cùng thời gian gửi và chủ đề.
- **Thực tập sinh:** gửi góp ý ẩn danh qua form.

Trang đầu cho phép chọn giao diện; có thể mở trực tiếp bằng `?role=owner`, `?role=management` hoặc `?role=intern`. Đây là lựa chọn giao diện mẫu, chưa phải cơ chế đăng nhập/phân quyền phía máy chủ.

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
