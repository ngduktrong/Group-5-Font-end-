const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export async function getFeedback() {
  const response = await fetch(`${API_BASE_URL}/feedback`)
  if (!response.ok) {
    throw new Error(`Feedback request failed (${response.status})`)
  }
  return response.json()
}
