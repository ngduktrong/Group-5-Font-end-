import { useEffect, useState } from 'react'
import OwnerPage from './pages/OwnerPage'
import ManagementPage from './pages/ManagementPage'
import InternPage from './pages/InternPage'
import './styles/feedback.css'

const roles = [
  { id: 'owner', label: 'Owner', detail: 'Theo dõi và rà soát' },
  { id: 'management', label: 'Ban quản lý', detail: 'Xem toàn bộ góp ý' },
  { id: 'intern', label: 'Thực tập sinh', detail: 'Gửi góp ý ẩn danh' },
]

function readRole() {
  const path = window.location.pathname.replace(/\/+$/, '')
  if (!path) return 'intern'
  const role = path.slice(1)
  return roles.some((item) => item.id === role) ? role : ''
}

export default function App() {
  const [activeRole, setActiveRole] = useState(readRole)

  useEffect(() => {
    const syncRole = () => setActiveRole(readRole())
    window.addEventListener('popstate', syncRole)
    return () => window.removeEventListener('popstate', syncRole)
  }, [])

  function navigateTo(role) {
    const url = new URL(window.location.href)
    url.pathname = role ? `/${role}` : '/'
    url.search = ''
    window.history.pushState({}, '', url)
    setActiveRole(role)
  }

  const page = {
    owner: <OwnerPage />,
    management: <ManagementPage />,
    intern: <InternPage />,
  }[activeRole]
  // Thực tập sinh không được dẫn sang trang danh sách.
  const isInternRoute = activeRole === 'intern'
  const isOwnerRoute = activeRole === 'owner' && window.location.pathname.replace(/\/+$/, '') === '/owner'

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" type="button" onClick={() => navigateTo(isInternRoute ? 'intern' : '')} aria-label={isInternRoute ? 'Hộp góp ý' : 'Về trang chọn giao diện'}>
            <span className="brand-mark" aria-hidden="true">G</span>
            <span className="brand-copy">
              <strong>Hộp góp ý</strong>
              <small>Không gian thực tập</small>
            </span>
          </button>
          {isOwnerRoute ? (
            <span className="owner-route-label"><span className="owner-route-dot" /> OWNER WORKSPACE</span>
          ) : !isInternRoute && (
            <nav className="role-nav" aria-label="Chọn giao diện theo vai trò">
              {roles.map((role) => (
                <button
                  key={role.id}
                  className={`role-tab${activeRole === role.id ? ' is-active' : ''}`}
                  type="button"
                  aria-current={activeRole === role.id ? 'page' : undefined}
                  onClick={() => navigateTo(role.id)}
                >
                  {role.label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main className="app-main">
        {page || <RoleChooser onSelect={navigateTo} />}
      </main>
      <footer className="app-footer">Hộp góp ý thực tập <span>·</span> Chia sẻ để cùng tốt hơn</footer>
    </div>
  )
}

function RoleChooser({ onSelect }) {
  const descriptions = {
    owner: 'Theo dõi tổng quan, xem mức độ phân loại và rà soát góp ý theo chủ đề.',
    management: 'Đọc toàn bộ góp ý cùng thời gian gửi và chủ đề được phân loại.',
    intern: 'Gửi chia sẻ ẩn danh trong vài phút. Không cần tạo tài khoản.',
  }

  return (
    <section className="chooser-page">
      <div className="chooser-heading">
        <span className="eyebrow">WORKSPACE THỰC TẬP</span>
        <h1>Chọn không gian làm việc</h1>
        <p>Mỗi giao diện được sắp xếp theo nhu cầu của từng vai trò.</p>
      </div>
      <div className="role-cards">
        {roles.map((role, index) => (
          <button className="role-card" key={role.id} type="button" onClick={() => onSelect(role.id)}>
            <span className={`role-card-icon role-card-icon-${role.id}`} aria-hidden="true">{['◈', '▤', '↗'][index]}</span>
            <span className="role-card-title">{role.label}</span>
            <span className="role-card-detail">{role.detail}</span>
            <span className="role-card-description">{descriptions[role.id]}</span>
            <span className="role-card-action">Mở giao diện <span aria-hidden="true">→</span></span>
          </button>
        ))}
      </div>
      <p className="chooser-note">Đây là bộ chọn giao diện mẫu; hệ thống hiện chưa có đăng nhập và phân quyền ở phía máy chủ.</p>
    </section>
  )
}
