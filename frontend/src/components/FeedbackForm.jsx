import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { submitFeedback } from '../services/feedbackService'

export default function FeedbackForm({ onSubmitSuccess, submitAction = submitFeedback }) {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [statusType, setStatusType] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSent, setIsSent] = useState(false)
  const thanksRef = useRef(null)
  const messageRef = useRef(null)
  const trimmedLength = message.trim().length

  useEffect(() => {
    if (isSent) thanksRef.current?.focus()
  }, [isSent])

  function writeAnother() {
    flushSync(() => setIsSent(false))
    messageRef.current?.focus()
  }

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
    setStatus('Đang gửi…')
    setStatusType('')

    try {
      await submitAction({ content: message })
      setStatus('')
      setMessage('')
      setIsSent(true)
      onSubmitSuccess?.()
    } catch (error) {
      setStatus(error.message || 'Gửi góp ý thất bại. Vui lòng thử lại.')
      setStatusType('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSent) {
    return (
      <div className="feedback-thanks">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
        <h2 ref={thanksRef} tabIndex={-1}>Đã nhận góp ý của bạn</h2>
        <p>Cảm ơn bạn đã chia sẻ.</p>
        <button type="button" onClick={writeAnother}>Gửi góp ý khác</button>
      </div>
    )
  }

  return (
    <form className="feedback-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <div className="message-card">
        <label htmlFor="message">Góp ý của bạn</label>
        <textarea
          id="message"
          ref={messageRef}
          value={message}
          readOnly={isSubmitting}
          onChange={(event) => {
            setMessage(event.target.value)
            setStatus('')
            setStatusType('')
          }}
          placeholder="Ví dụ: Phòng lab tầng 4 buổi chiều hơi nóng…"
          required
          minLength={10}
          maxLength={1000}
          aria-describedby="message-count"
          aria-invalid={statusType === 'error' ? 'true' : 'false'}
        />
        <small id="message-count">{trimmedLength.toLocaleString('vi-VN')}/1.000 ký tự, tối thiểu 10</small>
      </div>

      <div className="form-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting && <span className="spinner" aria-hidden="true" />}
          {isSubmitting ? 'Đang gửi…' : 'Gửi góp ý'}
        </button>
        {status ? (
          <p
            role="status"
            className={statusType === 'error' ? 'feedback-error' : ''}
          >
            {status}
          </p>
        ) : (
          <p>Không cần tên hay email. Đừng ghi thông tin cá nhân vào góp ý.</p>
        )}
      </div>
    </form>
  )
}
