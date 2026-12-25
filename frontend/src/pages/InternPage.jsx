import FeedbackForm from '../components/FeedbackForm'
import { submitInternFeedback } from '../services/feedbackService'

export default function InternPage() {
  return (
    <main className="role-page intern-page">
      <section className="page-hero intern-hero">
        <div>
          <span className="eyebrow">THỰC TẬP SINH</span>
          <h1>Chia sẻ điều bạn muốn cải thiện.</h1>
          <p>Góp ý của bạn giúp trải nghiệm thực tập ngày một tốt hơn.</p>
        </div>
        <div className="intern-hero-art" aria-hidden="true">✎</div>
      </section>

      <section className="intern-layout">
        <div className="content-panel intern-form-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">GỬI CHIA SẺ</span>
              <h2>Góp ý của bạn</h2>
              <p>Chỉ cần viết điều bạn muốn nhóm biết.</p>
            </div>
            <span className="step-mark">01 <span>/ 01</span></span>
          </div>
          <FeedbackForm submitAction={submitInternFeedback} />
        </div>

        <aside className="privacy-card">
          <span className="privacy-icon" aria-hidden="true">◇</span>
          <h2>Chia sẻ an tâm</h2>
          <p>Hệ thống không yêu cầu tên hay email người gửi.</p>
          <div className="privacy-divider" />
          <p className="privacy-tip"><strong>Mẹo nhỏ</strong><br />Đừng ghi thông tin cá nhân vào nội dung góp ý.</p>
          <span className="privacy-footnote">Tối thiểu 10, tối đa 1.000 ký tự</span>
        </aside>
      </section>
    </main>
  )
}