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

- `FeedbackSort.jsx` cho chọn **Mới nhất** hoặc **Mức ưu tiên**.
- `feedbackService.js` gửi `sort=priority` tới `/api/v1/feedbacks` hoặc
  `/api/v1/feedbacks/by-topic?topic=...`; chế độ mới nhất dùng mặc định của API.
- Frontend giữ thứ tự từ máy chủ, không tự sắp xếp lại một phần danh sách.
  Hợp đồng hiện có: `high → medium → low`, cùng mức theo `created_at DESC, id DESC`.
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

Không sửa nghiệp vụ production, schema hay migration. Mỗi repo có một nhánh
SCRUM-104 riêng vì thay đổi thuộc hai repository khác nhau. Không sửa README.

### Kết quả tự động đã chạy

| Mã | Nội dung | Kết quả |
|---|---|---|
| API-01 | Thứ tự high/medium/low trên danh sách đầy đủ, management và hai route lọc | Đạt |
| API-02 | Cùng mức, cùng thời gian: ID lớn đứng trước; lọc không lẫn chủ đề | Đạt |
| API-03 | PATCH mức ưu tiên lưu trong DB, không đổi chủ đề/nội dung, GET tải lại đúng vị trí | Đạt |
| API-04 | Tham số sort sai trả 422, chủ đề rỗng dữ liệu trả items=[] và count=0 | Đạt |
| API-05 | Chọn lại newest hoặc bỏ sort khôi phục thứ tự thời gian | Đạt |
| UI-01 | Nhãn tiếng Anh đúng lớp màu, không có tiền tố; giá trị thiếu/sai có nhãn trung tính | Đạt, render component |
| UI-02 | Thẻ giữ thứ tự API và nút sửa chủ đề; chờ/lỗi/rỗng không hiện thẻ cũ | Đạt, render component |
| UI-03 | Bộ chọn có label và option đang được chọn đúng với state | Đạt, render component |
| UI-04 | Service gửi sort cùng chủ đề có dấu, giữ AbortSignal, xử lý kết quả rỗng/lỗi | Đạt |

Backend: **39 passed**, 1 cảnh báo deprecation từ Starlette/AnyIO (không phải lỗi test).
Frontend: **28 passed**. Production build: **đạt**.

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

### Kiểm tra trình duyệt cần Quân/Phong xác nhận tiếp

Trong lượt SCRUM-104, preview đã khởi động nhưng người dùng dừng Computer Use
bằng Escape trước khi mở trang kiểm thử. Preview đã được dừng. **Chưa ghi nhận
kết quả thao tác trình duyệt mới hay kiểm tra đầu cuối với API thật cho SCRUM-104.**
Không đánh dấu các mục sau là đã đạt chỉ dựa trên test render:

1. Mở `http://127.0.0.1:5179/management`: thấy 20/24 thẻ, thứ tự mới nhất.
2. Kiểm tra nhãn `high`, `medium`, `low` có màu tương ứng; thẻ #24 thiếu priority
   hiện `Chưa xác định` (nội dung giả của thẻ không dùng làm nhãn chuẩn).
3. Bấm Xem thêm để có 24/24; chọn mức ưu tiên: high đứng trước medium và low,
   thẻ không xác định đứng cuối; số thẻ trở lại 20/24.
4. Lọc Mentor rồi Dự án: giữ chế độ sắp xếp, không lẫn chủ đề; chọn mới nhất để
   xác nhận thứ tự thời gian quay lại.
5. Chọn “Chưa có dữ liệu”: thấy thông báo rỗng; chuyển lại Tất cả hoạt động.
6. Lặp lại lọc/sắp xếp tại `/owner`; chờ tự làm mới để kiểm tra giữ lựa chọn.
7. Kiểm tra màn hình hẹp và dùng bàn phím Tab/phím mũi tên để đổi select.
8. Trên môi trường test riêng có backend thật: đối chiếu thứ tự ID từ API với
   giao diện, kiểm tra cập nhật mức ưu tiên rồi tải lại. Không dùng preview để
   kiểm tra PATCH vì preview cố ý chặn ghi.

Ghi ngày giờ, môi trường, người chạy, kết quả mong đợi/thực tế và ảnh chụp hoặc
ID góp ý của từng bước khi review; không đưa dữ liệu riêng tư hay secret vào log.
Chưa có xác nhận review trực tiếp từ Phong trong lượt này.

## 4. Khoảng thiếu so với tin Slack mới

Nguồn: [tin Trọng lúc 14:05 ngày 30/12/2026](https://tttnt1226.slack.com/archives/C0CTJ52J3U1/p1798614305982449).
Tin yêu cầu test các mức ưu tiên, hiển thị nhãn, sắp xếp, lọc kết hợp và lưu bằng
chứng. Đồng thời phần SCRUM-101 nhắc cả thứ tự thấp → cao.

**GAP-01 — Chưa hỗ trợ thấp → cao:** API và UI hiện chỉ có `newest` và `priority`
(cao → thấp). Test xác nhận `priority_asc` trả 422; đây là ví dụ giá trị chưa được
hỗ trợ, không phải tham số đã thống nhất. Cần nhóm chốt hợp đồng API và bổ sung
backend/frontend bằng công việc riêng trước khi coi yêu cầu hai chiều là hoàn tất.
SCRUM-104 không tự đổi hợp đồng API để tránh che khuất khoảng thiếu này.

## 5. Lưu ý khi review và merge

- Đọc diff test cùng log thực tế, không coi pass render là pass tương tác trình duyệt.
- Review nhánh backend và frontend độc lập; tài liệu tổng hợp chỉ duy trì ở file này.
- Các ghi chú code mới viết tiếng Việt (`# ##` trong Python, `// ##` trong JavaScript).
- Chỉ cập nhật trạng thái hoàn tất kiểm thử sau khi các bước trình duyệt còn thiếu
  và GAP-01 đã được người phụ trách xác nhận phạm vi xử lý.
