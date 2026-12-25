import { useEffect, useState } from 'react'
import { submitFeedback } from '../services/feedbackService'

export default function FeedbackForm({ onSubmitSuccess, submitAction = submitFeedback }) {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [statusType, setStatusType] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const trimmedLength = message.trim().length

  useEffect(() => {
    if (statusType !== 'success') return
    const timer = window.setTimeout(() => {
      setStatus('')
      setStatusType('')
    }, 3000)
    return () => window.clearTimeout(timer)
  }, [statusType])

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    if (trimmedLength < 10) {
      setStatus('Góp ý cần có ít nhất 10 ký tự.')
      setStatusType('error')
      return
    }

    if (trimmedLength > 1000) {
      setStatus('Góp ý không được vượt quá 1.000 ký tự.')
      setStatusType('error')
      return
    }

    setIsSubmitting(true)
    setStatus('Đang gửi...')
    setStatusType('')

    try {
      await submitAction({ content: message })
      setStatus('Gửi góp ý thành công.')
      setStatusType('success')
      setMessage('')
      onSubmitSuccess?.()
    } catch (error) {
      setStatus(error.message || 'Gửi góp ý thất bại. Vui lòng thử lại.')
      setStatusType('error')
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
        onChange={(event) => {
          setMessage(event.target.value)
          setStatus('')
          setStatusType('')
        }}
        placeholder="không điền thông tin cá nhân"
        required
        minLength={10}
        maxLength={1000}
        aria-describedby="message-count"
        aria-invalid={statusType === 'error' ? 'true' : 'false'}
      />
      <small id="message-count">{trimmedLength.toLocaleString('vi-VN')}/1.000 ký tự</small>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Đang gửi...' : 'Gửi góp ý'}
      </button>
      {status && (
        <p
          role="status"
          className={
            statusType === 'success'
              ? 'feedback-toast feedback-success'
              : statusType === 'error'
                ? 'feedback-error'
                : ''
          }
        >
          {status}
        </p>
      )}
    </form>
  )
}
