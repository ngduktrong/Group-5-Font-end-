import FeedbackForm from '../components/FeedbackForm'
import '../styles/feedback.css'

export default function FeedbackPage() {
  return (
    <main className="feedback-page">
      <h1>Gửi phản hồi</h1>
      <FeedbackForm />
    </main>
  )
}
