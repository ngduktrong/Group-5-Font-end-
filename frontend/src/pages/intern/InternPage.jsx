import InternFeedbackForm from '../../components/intern/InternFeedbackForm'
import '../../styles/intern.css'

export default function InternPage({ onNavigateDashboard }) {
  return (
    <main className="feedback-page intern-page">
      {onNavigateDashboard && (
        <button className="intern-back-button" type="button" onClick={onNavigateDashboard}>
          ← Quay lại Dashboard
        </button>
      )}

      <header className="feedback-hero">
        <h1>Góp ý thực tập</h1>
        <p className="feedback-intro">
          Chia sẻ góp ý của bạn để nhóm cải thiện hoạt động thực tập.
        </p>
      </header>

      <section className="feedback-compose" aria-label="Gửi góp ý">
        <p className="intern-note">
          Góp ý được gửi ẩn danh. Vui lòng không ghi tên, email, số điện thoại
          hay thông tin cá nhân khác.
        </p>
        <InternFeedbackForm />
      </section>
    </main>
  )
}