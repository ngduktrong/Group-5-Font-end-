# Thay đổi và minh chứng SCRUM-102, SCRUM-103, SCRUM-104

Ngày cập nhật: 30/12/2026. Phụ trách: Quân; phối hợp kiểm thử/review: Phong.

Tài liệu này tập trung mô tả thay đổi để review, không bổ sung nội dung vào README.
Trước SCRUM-104 đã chạy `git pull --ff-only origin develop` ở cả hai repo.
Mốc bắt đầu: frontend `7ff654a`, backend `d2635b2`.

## 1. SCRUM-102 — Nhãn mức ưu tiên

- `frontend/src/components/PriorityBadge.jsx` nhận trường `priority` do API trả về.
- Nhãn `high`, `medium`, `low` lần lượt dùng màu đỏ, vàng, xanh; không thêm tiền tố
  “Ưu tiên:”. Nhãn có chữ để người dùng không phải phân biệt chỉ bằng màu.
- Dữ liệu thiếu, `null`, rỗng hoặc giá trị không hợp lệ hiển thị `Chưa xác định`
  với màu trung tính, không tự đoán thành `medium`.
- `FeedbackList.jsx` dùng component này trên từng thẻ ở cả trang quản lý và Owner,
  kể cả khi bật sửa chủ đề. `feedback.css` chứa lớp màu và bố cục nhãn.
- Ghi chú tiếng Việt đã bổ sung phía trên hàm bằng `// ##`.
- Các commit gốc: `5930b6c`, `4c3a074`, `3616f91`; hiện đã được tích hợp vào develop.

## 2. SCRUM-103 — Bộ chọn sắp xếp

- `FeedbackSort.jsx` cho chọn **Mới nhất**, **high → medium → low** hoặc
  **low → medium → high** (bổ sung trong lượt hoàn thiện SCRUM-104).
- `feedbackService.js` gửi `sort=priority` hoặc `sort=priority_asc` tới `/api/v1/feedbacks` hoặc
  `/api/v1/feedbacks/by-topic?topic=...`; chế độ mới nhất dùng mặc định của API.
- Frontend giữ thứ tự từ máy chủ, không tự sắp xếp lại một phần danh sách.
  Hợp đồng: `priority` là cao → thấp, `priority_asc` là thấp → cao;
  cùng mức luôn theo `created_at DESC, id DESC` ở cả hai chiều.
- `ManagementPage.jsx`: giữ lựa chọn khi đổi chủ đề; đổi thứ tự đặt lại giới hạn
  hiển thị về 20 thẻ. `OwnerPage.jsx`: giữ lựa chọn khi lọc và khi tự làm mới.
- Hàm và phần xử lý mới có ghi chú tiếng Việt. Commit gốc: `39ab7fe`.
- Minh chứng ở lượt SCRUM-103: đã thao tác trình duyệt với 24 góp ý giả, xác nhận
  hai cách sắp xếp, kết hợp lọc Mentor trên cả hai trang, và đặt lại 24 thẻ về 20.
  Đây là kiểm tra trước đó, không được tính là lần kiểm tra trình duyệt SCRUM-104.

## 3. SCRUM-104 — Test API và kiểm thử giao diện

### Phạm vi nhánh

| Repo | Nhánh riêng của SCRUM-104 | Nội dung mới |
|---|---|---|
| Backend | `feature/SCRUM-104/feedback-priority/test_priority_api` | Bổ sung test API, lưu log |
| Frontend | `feature/SCRUM-104/feedback-priority/test_priority_ui` | Test render component, preview dữ liệu giả, log và tài liệu này |

Lượt hoàn thiện bổ sung hợp đồng `priority_asc` trong API, repository và frontend,
đồng thời mở rộng test. Không đổi schema hay migration. Mỗi repo có một nhánh
SCRUM-104 riêng vì thay đổi thuộc hai repository khác nhau. Không sửa README.

### Kết quả tự động đã chạy

| Mã | Nội dung | Kết quả |
|---|---|---|
| API-01 | Cả hai chiều ưu tiên trên danh sách đầy đủ, management và hai route lọc | Đạt |
| API-02 | Cùng mức, cùng thời gian: ID lớn đứng trước ở cả hai chiều; lọc không lẫn chủ đề | Đạt |
| API-03 | PATCH mức ưu tiên lưu trong DB, không đổi chủ đề/nội dung, GET tải lại đúng vị trí | Đạt |
| API-04 | Tham số sort sai trả 422, chủ đề rỗng dữ liệu trả items=[] và count=0 | Đạt |
| API-05 | Chọn lại newest hoặc bỏ sort khôi phục thứ tự thời gian | Đạt |
| UI-01 | Nhãn tiếng Anh đúng lớp màu, không có tiền tố; giá trị thiếu/sai có nhãn trung tính | Đạt, render component |
| UI-02 | Thẻ giữ thứ tự API và nút sửa chủ đề; chờ/lỗi/rỗng không hiện thẻ cũ | Đạt, render component |
| UI-03 | Bộ chọn có label và cả ba option phản ánh đúng state | Đạt, render component |
| UI-04 | Service gửi sort cùng chủ đề có dấu, giữ AbortSignal, xử lý kết quả rỗng/lỗi | Đạt |

Backend: **47 passed**, 1 cảnh báo deprecation từ Starlette/AnyIO (không phải lỗi test).
Frontend: **31 passed**. Production build: **đạt**.

Log frontend: [scrum-104-frontend.txt](../frontend/reports/scrum-104-frontend.txt).
Log backend nằm trong repo backend: `reports/scrum-104-api.txt`.
Các con số là tổng nhóm test được chạy, có cả test đã tồn tại trước SCRUM-104.

Lệnh tái hiện ở backend:

```powershell
.\.venv\Scripts\python.exe -m pytest tests/test_sort_priority.py tests/test_update_priority.py tests/test_priority_model.py tests/test_priority_classifier.py -q
```

Lệnh tái hiện ở thư mục `frontend` của repo frontend:

```powershell
npm.cmd test
npm.cmd run build
node scripts/preview-priority.mjs
```

Test backend dùng SQLite riêng trong bộ nhớ và hoàn trả dependency override sau
mỗi test. Preview chỉ bind `127.0.0.1:5179`, ghi đè URL API bằng API giả nội bộ,
chỉ cho GET; không dùng database/LLM/môi trường triển khai thật. Test render dùng
cache Vite riêng để không xung đột với preview.

### Kiểm tra trình duyệt đã hoàn tất

Lượt đầu bị dừng bằng Escape; lượt tiếp theo người dùng yêu cầu kiểm thử tiếp.
Đã kiểm tra Chrome ngày 30/12/2026, khoảng 14:42–14:48, bằng frontend thật nối
router FastAPI thật qua proxy localhost. Database SQLite có 24 góp ý giả trong
bộ nhớ, không phải dữ liệu nhóm. Không dùng mock API trong các bước dưới đây.

| Mã | Thao tác và kết quả thực tế | Kết quả |
|---|---|---|
| E2E-01 | Quản lý mặc định hiện 20/24; chọn thấp → cao: low #24, #21, #18... rồi medium, high | Đạt |
| E2E-02 | Lọc Mentor vẫn thấp → cao: low #24, #18, #12, #6; medium #20, #14, #8, #2; high #22, #16, #10, #4 | Đạt |
| E2E-03 | Chọn chủ đề Chưa có dữ liệu hiện thông báo rỗng; chọn Tất cả tải lại 20/24, giữ chiều | Đạt |
| E2E-04 | Xem thêm hiện 24/24; đổi sang cao → thấp đặt lại 20/24, high #22, #19, #16... đứng đầu | Đạt |
| E2E-05 | Owner chọn thấp → cao rồi lọc Mentor: đúng 12 ID như E2E-02 | Đạt |
| E2E-06 | Owner chuyển mới nhất: #24, #22, #20...; chuyển cao → thấp: high #22, #16, #10, #4 đứng đầu | Đạt |
| E2E-07 | Owner tự làm mới vẫn giữ bộ lọc Mentor và chiều; log ghi các request sort lặp lại thành công | Đạt |
| E2E-08 | Nhãn low xanh, medium vàng, high đỏ, chữ tiếng Anh không có tiền tố; bố cục rộng và một cột ở cửa sổ khoảng 718px không che bộ chọn/nhãn | Đạt |
| E2E-09 | Dùng Home, End, phím mũi tên và Enter đổi select; nội dung và thứ tự danh sách đổi tương ứng | Đạt |

Đã quan sát trực tiếp ảnh màn hình trên Chrome trong lượt kiểm thử. Log request
thật được lưu ở repo backend: `reports/scrum-104-browser-api.txt` (HTTP 200 cho
`priority_asc`, `priority`, lọc Mentor, chủ đề rỗng và tự làm mới).
Không khẳng định đây là kiểm tra mọi thiết bị di động hay kiểm tra môi trường triển khai.
PATCH/lưu dữ liệu được xác nhận bằng test API dùng session mới, không thao tác
PATCH qua giao diện vì màn hình hiện chỉ sửa chủ đề, chưa có điều khiển sửa ưu tiên.
Preview và API test đã dừng sau kiểm thử. Chưa có xác nhận review trực tiếp từ Phong.

Để tái hiện đầu cuối, mở hai terminal riêng:

```powershell
# Tại repo Backend: khởi chạy API test thật cổng 8009, SQLite trong bộ nhớ.
.\.venv\Scripts\python.exe -m scripts.preview_priority_api
```

```powershell
# Tại thư mục frontend của repo Frontend: proxy tới API test, không dùng mock.
node scripts/preview-priority.mjs --real-api
```

Mở `http://127.0.0.1:5179/management` và `/owner`. Dừng cả hai bằng Ctrl+C.
Chạy preview không có `--real-api` vẫn dùng API giả để thử dữ liệu thiếu priority;
trường hợp này không thay thế bằng chứng đầu cuối ở trên.

## 4. Khoảng thiếu so với tin Slack mới

Nguồn: [tin Trọng lúc 14:05 ngày 30/12/2026](https://tttnt1226.slack.com/archives/C0CTJ52J3U1/p1798614305982449).
Tin yêu cầu test các mức ưu tiên, hiển thị nhãn, sắp xếp, lọc kết hợp và lưu bằng
chứng. Đồng thời phần SCRUM-101 nhắc cả thứ tự thấp → cao.

**GAP-01 — Đã xử lý theo yêu cầu bổ sung của người dùng:** thêm `priority_asc`
trên cả bốn route, repository SQLAlchemy, service frontend, bộ chọn và mô tả thứ
tự trên hai trang. Test không còn mong đợi 422 cho `priority_asc`; thay bằng ca
thành công ở hai chiều. Giá trị không hỗ trợ như `invalid`/`oldest` vẫn trả 422.
Backend phải được cập nhật trước hoặc cùng lúc với frontend; frontend mới gọi
`priority_asc` vào backend cũ sẽ nhận 422. Đã cập nhật `docs/api.md` ở backend.

## 5. Lưu ý khi review và merge

- Đọc diff test cùng log thực tế, không coi pass render là pass tương tác trình duyệt.
- Review nhánh backend và frontend độc lập; tài liệu tổng hợp chỉ duy trì ở file này.
- Các ghi chú code mới viết tiếng Việt (`# ##` trong Python, `// ##` trong JavaScript).
- Kiểm thử tự động và chức năng trình duyệt đã hoàn tất trong môi trường test local;
  nhóm vẫn cần review PR, triển khai backend/frontend tương ứng và smoke test triển khai.
