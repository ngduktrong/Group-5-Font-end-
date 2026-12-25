import '../styles/dashboard.css'

export default function DashboardPage({ onNavigateIntern }) {
  return (
    <main className="dashboard-page">
      <header className="dashboard-hero">
        <p className="dashboard-eyebrow">HỆ THỐNG GÓP Ý</p>
        <h1>Dashboard chính</h1>
        <p>Chọn vai trò để truy cập giao diện phù hợp.</p>
      </header>

      <section className="dashboard-grid" aria-label="Các vai trò">
        <button className="dashboard-card dashboard-card-active" type="button" onClick={onNavigateIntern}>
          <span className="dashboard-card-icon" aria-hidden="true">I</span>
          <span>
            <strong>Intern</strong>
            <small>Mở trang gửi góp ý dành cho thực tập sinh</small>
          </span>
          <span className="dashboard-card-action">Truy cập →</span>
        </button>

        <div className="dashboard-card dashboard-card-disabled" aria-disabled="true">
          <span className="dashboard-card-icon" aria-hidden="true">BM</span>
          <span>
            <strong>Ban quản lý</strong>
            <small>Sẽ được tích hợp trong Sprint sau</small>
          </span>
          <span className="dashboard-card-action">Sắp có</span>
        </div>

        <div className="dashboard-card dashboard-card-disabled" aria-disabled="true">
          <span className="dashboard-card-icon" aria-hidden="true">PO</span>
          <span>
            <strong>Product Owner</strong>
            <small>Sẽ được tích hợp trong Sprint sau</small>
          </span>
          <span className="dashboard-card-action">Sắp có</span>
        </div>
      </section>
    </main>
  )
}
