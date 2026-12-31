import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'

// ## Dữ liệu giả chỉ dành cho kiểm thử; không đọc hoặc ghi database của nhóm.
const items = Array.from({ length: 24 }, (_, index) => ({
  id: index + 1,
  content: `Kiểm thử ${['high', 'medium', 'low'][index % 3]} #${index + 1}`,
  priority: index === 23 ? undefined : ['high', 'medium', 'low'][index % 3],
  topic: index % 2 ? 'Mentor' : 'Dự án',
  created_at: new Date(Date.UTC(2026, 11, 29, index)).toISOString(),
}))

// ## Trả dữ liệu giả theo bộ lọc/thứ tự để người review tái hiện thao tác trình duyệt.
function serveFixtures(req, res) {
  const url = new URL(req.url, 'http://localhost')
  let payload
  if (req.method !== 'GET') {
    res.statusCode = 405
    payload = { detail: 'Preview chỉ hỗ trợ đọc; không dùng để kiểm tra sửa chủ đề.' }
  } else if (url.pathname === '/topics') {
    payload = [{ id: 1, name: 'Mentor' }, { id: 2, name: 'Dự án' }, { id: 3, name: 'Chưa có dữ liệu' }]
  } else if (url.pathname === '/feedbacks' || url.pathname === '/feedbacks/by-topic') {
    const topic = url.searchParams.get('topic')
    const sorted = items.filter(item => !topic || item.topic === topic)
    const ranks = { high: 0, medium: 1, low: 2 }
    const sort = url.searchParams.get('sort')
    // Giá trị thiếu luôn ở cuối, kể cả khi đảo chiều ưu tiên.
    sorted.sort((a, b) => {
      if (sort !== 'priority' && sort !== 'priority_asc') return b.id - a.id
      if (a.priority === undefined || b.priority === undefined) {
        return Number(a.priority === undefined) - Number(b.priority === undefined) || b.id - a.id
      }
      const direction = sort === 'priority_asc' ? -1 : 1
      return direction * (ranks[a.priority] - ranks[b.priority]) || b.id - a.id
    })
    payload = topic ? { items: sorted, count: sorted.length } : sorted
    console.log(`GET ${url.pathname} topic=${topic || 'all'} sort=${url.searchParams.get('sort') || 'newest'}`)
  } else {
    res.statusCode = 404
    payload = { detail: 'Không có endpoint này trong preview.' }
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

// ## Khởi chạy preview trên localhost, ghi đè URL API để không gọi nhầm môi trường thật.
async function main() {
  const realApi = process.argv.includes('--real-api')
  process.env.VITE_API_BASE_URL = ''
  process.env.VITE_API_URL = ''
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    configFile: false,
    plugins: [react(), {
      name: 'priority-test-fixtures',
      // ## Gắn API giả trước các middleware khác, không chuyển tiếp sang backend thật.
      configureServer(vite) { if (!realApi) vite.middlewares.use('/api/v1', serveFixtures) },
    }],
    server: {
      host: '127.0.0.1', port: 5179, strictPort: true,
      proxy: realApi ? { '/api/v1': 'http://127.0.0.1:8009' } : undefined,
    },
  })
  await server.listen()
  console.log(`Preview ${realApi ? 'API thật với DB test tại cổng 8009' : 'API giả'}: http://127.0.0.1:5179/management và /owner. Dừng bằng Ctrl+C.`)
}

await main()
