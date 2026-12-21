const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? import.meta.env.VITE_API_URL ?? ''

export async function submitFeedback(feedback) {
  const response = await fetch(`${API_BASE_URL}/api/v1/feedbacks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(feedback),
  })

  if (!response.ok) {
    throw new Error(`Feedback request failed (${response.status})`)
  }

  return response.json()
}
