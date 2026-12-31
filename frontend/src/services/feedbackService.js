const API_BASE_URL =
  (import.meta.env?.VITE_API_BASE_URL ?? import.meta.env?.VITE_API_URL ?? '').replace(/\/+$/, '')

// Mất mạng thì trình duyệt báo lỗi tiếng Anh, nên đổi sang câu dễ hiểu. Lỗi do huỷ yêu cầu thì giữ nguyên.
async function request(path, options) {
  try {
    return await fetch(`${API_BASE_URL}${path}`, options)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Không kết nối được máy chủ. Vui lòng thử lại.')
  }
}

async function getJson(path, signal, fallbackMessage) {
  const response = await request(path, { signal })
  if (!response.ok) {
    let message = fallbackMessage
    try {
      const payload = await response.json()
      if (typeof payload.detail === 'string') message = payload.detail
    } catch {
      // Keep the user-facing fallback for non-JSON error responses.
    }
    throw new Error(message)
  }

  return response.json()
}

export async function listTopics({ signal } = {}) {
  const topics = await getJson(
    '/api/v1/topics',
    signal,
    'Không thể tải danh sách chủ đề. Vui lòng thử lại.',
  )

  if (!Array.isArray(topics) || topics.some((topic) => typeof topic?.name !== 'string')) {
    throw new Error('Dữ liệu chủ đề từ máy chủ không hợp lệ.')
  }

  return topics
}

// ## Tải góp ý theo chủ đề và thứ tự đã chọn, giữ nguyên thứ tự do API trả về.
export async function listFeedbacks(topic = '', { signal, sort = 'newest' } = {}) {
  const params = new URLSearchParams()
  if (topic) params.set('topic', topic)
  if (sort === 'priority' || sort === 'priority_asc') params.set('sort', sort)
  const endpoint = topic ? '/api/v1/feedbacks/by-topic' : '/api/v1/feedbacks'
  const query = params.toString()
  const path = query ? `${endpoint}?${query}` : endpoint
  const payload = await getJson(
    path,
    signal,
    'Không thể tải danh sách góp ý. Vui lòng thử lại.',
  )

  if (!topic && Array.isArray(payload)) {
    return { items: payload, count: payload.length }
  }

  if (
    topic &&
    payload &&
    Array.isArray(payload.items) &&
    Number.isInteger(payload.count) &&
    payload.count >= 0
  ) {
    return { items: payload.items, count: payload.count }
  }

  throw new Error('Dữ liệu danh sách góp ý từ máy chủ không hợp lệ.')
}

export async function submitFeedback(feedback) {
  const content = typeof feedback?.content === 'string' ? feedback.content.trim() : ''
  if (content.length < 10 || content.length > 1000) {
    throw new Error('Góp ý phải có từ 10 đến 1.000 ký tự.')
  }

  const response = await request('/api/v1/feedbacks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ content }),
  })

  if (!response.ok) {
    let message = 'Gửi góp ý thất bại. Vui lòng thử lại.'
    try {
      const payload = await response.json()
      if (typeof payload.detail === 'string') message = payload.detail
      else if (Array.isArray(payload.detail)) message = 'Góp ý phải có từ 10 đến 1.000 ký tự.'
    } catch {
      // Keep the friendly fallback for non-JSON error responses.
    }
    throw new Error(message)
  }

  return response.json()
}

export async function submitInternFeedback(feedback) {
  const content = typeof feedback?.content === 'string' ? feedback.content.trim() : ''
  if (content.length < 10 || content.length > 1000) {
    throw new Error('Góp ý phải có từ 10 đến 1.000 ký tự.')
  }

  const response = await request('/api/v1/feedbacks/intern', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ content }),
  })

  if (!response.ok) {
    let message = 'Gửi góp ý thất bại. Vui lòng thử lại.'
    try {
      const payload = await response.json()
      if (typeof payload.detail === 'string') message = payload.detail
      else if (Array.isArray(payload.detail)) message = 'Góp ý phải có từ 10 đến 1.000 ký tự.'
    } catch {
      // Keep the friendly fallback for non-JSON error responses.
    }
    throw new Error(message)
  }

  return response.json()
}

export async function updateFeedbackTopic(feedbackId, topic) {
  const response = await request(`/api/v1/feedbacks/${feedbackId}/topic`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ topic }),
  })

  if (response.status === 404) {
    throw new Error('Không tìm thấy góp ý này. Vui lòng tải lại trang.')
  }
  if (response.status === 422) {
    throw new Error('Chủ đề này không còn trong danh sách. Vui lòng tải lại trang.')
  }
  if (!response.ok) throw new Error('Chưa lưu được chủ đề. Vui lòng thử lại.')

  return response.json()
}
