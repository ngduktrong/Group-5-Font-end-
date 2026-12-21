const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? import.meta.env.VITE_API_URL ?? ''

export async function submitFeedback(feedback) {
  const content = typeof feedback?.content === 'string' ? feedback.content.trim() : ''
  if (content.length < 10 || content.length > 1000) {
    throw new Error('Góp ý phải có từ 10 đến 1.000 ký tự.')
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/feedbacks`, {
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
