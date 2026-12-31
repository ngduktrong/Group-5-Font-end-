import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

let server, PriorityBadge, FeedbackList, FeedbackSort

// ## Biên dịch component thật bằng Vite, không cần cài thêm thư viện kiểm thử giao diện.
before(async () => {
  server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    configFile: false,
    cacheDir: fileURLToPath(new URL('../node_modules/.vite-priority-tests', import.meta.url)),
    plugins: [react()],
    optimizeDeps: { noDiscovery: true, entries: [] },
    server: { middlewareMode: true },
    appType: 'custom',
  })
  PriorityBadge = (await server.ssrLoadModule('/src/components/PriorityBadge.jsx')).default
  FeedbackList = (await server.ssrLoadModule('/src/components/FeedbackList.jsx')).default
  FeedbackSort = (await server.ssrLoadModule('/src/components/FeedbackSort.jsx')).default
})

// ## Đóng bộ theo dõi file để tiến trình kiểm thử kết thúc sạch sẽ.
after(async () => { await server?.close() })

// ## Ba mức phải có chữ tiếng Việt và lớp màu riêng, không có tiền tố ưu tiên.
for (const [priority, label] of [['high', 'Cao'], ['medium', 'Trung bình'], ['low', 'Thấp']]) {
  test(`nhãn ${priority} có chữ và lớp màu tương ứng`, () => {
    const html = renderToStaticMarkup(React.createElement(PriorityBadge, { priority }))
    assert.match(html, new RegExp(`feedback-priority--${priority}`))
    assert.ok(html.endsWith(`>${label}</span>`))
    assert.ok(!html.includes('Ưu tiên:'))
  })
}

// ## Dữ liệu thiếu hoặc sai phải dùng nhãn trung tính, không gán nhầm mức trung bình.
for (const priority of [undefined, null, '', 'urgent', 'toString']) {
  test(`nhãn dự phòng cho priority=${priority}`, () => {
    const html = renderToStaticMarkup(React.createElement(PriorityBadge, { priority }))
    assert.match(html, /feedback-priority--unknown/)
    assert.ok(html.includes('Chưa xác định'))
  })
}

// ## Danh sách giữ thứ tự API và hiển thị nhãn cả khi có nút sửa chủ đề.
test('thẻ góp ý giữ thứ tự và vẫn cho sửa chủ đề', () => {
  const items = ['low', 'high', 'medium'].map((priority, id) => ({
    id, priority, content: `Góp ý số ${id}`, topic: 'Mentor', created_at: '2026-12-30T03:00:00Z',
  }))
  const html = renderToStaticMarkup(React.createElement(FeedbackList, {
    items, topics: [{ id: 1, name: 'Mentor' }], onTopicSaved: () => {},
  }))
  assert.equal((html.match(/class="feedback-card"/g) || []).length, 3)
  assert.ok(html.indexOf('Góp ý số 0') < html.indexOf('Góp ý số 1'))
  assert.ok(html.indexOf('Góp ý số 1') < html.indexOf('Góp ý số 2'))
  assert.equal((html.match(/topic-edit-button/g) || []).length, 3)
  for (const priority of ['high', 'medium', 'low']) assert.ok(html.includes(`feedback-priority--${priority}`))
})

// ## Trạng thái chờ, lỗi hoặc rỗng không được hiển thị thẻ dữ liệu cũ.
for (const props of [{ isLoading: true }, { error: 'Không tải được' }, { items: [], emptyMessage: 'Chưa có góp ý' }]) {
  test(`trạng thái danh sách: ${JSON.stringify(props)}`, () => {
    const items = [{ id: 1, priority: 'high', content: 'Dữ liệu cũ', topic: 'Mentor', created_at: '2026-12-30T03:00:00Z' }]
    const html = renderToStaticMarkup(React.createElement(FeedbackList, { items, ...props }))
    assert.ok(!html.includes('feedback-priority'))
    assert.ok(!html.includes('class="feedback-card"'))
  })
}

// ## Bộ chọn có nhãn truy cập được và phản ánh đúng lựa chọn đang dùng.
for (const value of ['newest', 'priority', 'priority_asc']) {
  test(`bộ chọn phản ánh chế độ ${value}`, () => {
    const html = renderToStaticMarkup(React.createElement(FeedbackSort, { value, onChange: () => {} }))
    assert.ok(html.includes('Sắp xếp theo'))
    assert.match(html, new RegExp(`value="${value}" selected=""`))
    assert.ok(html.includes('<label'))
  })
}
