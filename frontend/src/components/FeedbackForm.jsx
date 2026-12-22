import { useState } from 'react'
import { submitFeedback } from '../services/feedbackService'

export default function FeedbackForm({ onSubmitSuccess }) {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const trimmedLength = message.trim().length

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setStatus('Đang gửi...')

    try {
      await submitFeedback({ content: message })
      setStatus('Gửi góp ý thành công.')
      setMessage('')
      onSubmitSuccess?.()
    } catch (error) {
      setStatus(error.message || 'Gửi góp ý thất bại. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="feedback-form" onSubmit={handleSubmit}>
      <label htmlFor="message">Góp ý (10–1.000 ký tự)</label>
      <textarea
        id="message"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        required
        minLength={10}
        maxLength={1000}
        aria-describedby="message-count"
      />
      <small id="message-count">{trimmedLength}/1.000 ký tự</small>

      <button type="submit" disabled={isSubmitting || trimmedLength < 10}>
        {isSubmitting ? 'Đang gửi...' : 'Gửi góp ý'}
      </button>
      {status && <p role="status">{status}</p>}
    </form>
  )
}
