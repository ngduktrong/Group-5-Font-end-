import FeedbackForm from '../components/FeedbackForm'
import '../styles/feedback.css'

export default function FeedbackPage() {
  return (
    <main className="feedback-page">
      <div className="feedback-container">
        <header className="feedback-header">
          <h1 className="feedback-title">Gửi phản hồi</h1>
          <h2 className="feedback-subtitle">
            Mọi đóng góp đều quý báu và giúp LaWI tiến xa hơn
          </h2>
        </header>
        <FeedbackForm />
      </div>
    </main>
  )
}