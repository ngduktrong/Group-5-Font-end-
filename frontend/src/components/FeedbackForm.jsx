import { useState } from 'react'
import { submitFeedback } from '../services/feedbackService'

export default function FeedbackForm() {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus('Đang gửi...')

    try {
      await submitFeedback({ content: message })
      setStatus('Gửi phản hồi thành công.')
      setMessage('')
    } catch (error) {
      setStatus(error.message)
    }
  }

  return (
    <form className="feedback-form" onSubmit={handleSubmit}>
      <label htmlFor="message">Phản hồi</label>
      <textarea
        id="message"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        required
      />

      <button type="submit">Gửi phản hồi</button>
      {status && <p role="status">{status}</p>}
    </form>
  )
}
