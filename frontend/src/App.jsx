import { useEffect, useState } from 'react'
import OwnerPage from './pages/OwnerPage'
import ManagementPage from './pages/ManagementPage'
import InternPage from './pages/InternPage'
import BoxIllustration from './components/BoxIllustration'
import './styles/feedback.css'

const roles = [
  { id: 'owner', label: 'Owner' },
  { id: 'management', label: 'Ban quản lý' },
  { id: 'intern', label: 'Thực tập sinh' },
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
            <img src="/logo.svg" alt="" width="32" height="32" />
            Hộp góp ý thực tập
          </button>
          {isOwnerRoute ? (
            <span className="owner-route-label">Owner</span>
          ) : !isInternRoute && page && (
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
      <footer className="app-footer">Hộp góp ý thực tập. Chia sẻ để cùng tốt hơn.</footer>
    </div>
  )
}

const entrances = [
  { id: 'intern', title: 'Thực tập sinh', description: 'Gửi góp ý, không cần tài khoản.', action: 'Gửi góp ý' },
  { id: 'management', title: 'Ban quản lý', description: 'Đọc, lọc và sửa chủ đề góp ý.', action: 'Xem góp ý' },
  { id: 'owner', title: 'Owner', description: 'Theo dõi số liệu theo chủ đề.', action: 'Xem tổng quan' },
]

function RoleChooser({ onSelect }) {
  return (
    <div className="chooser-page">
      <section className="chooser-hero">
        <div className="chooser-hero-inner">
          <div>
            <h1>Góp ý ẩn danh cho kỳ thực tập tốt hơn</h1>
            <p>Thực tập sinh gửi, hệ thống gắn chủ đề, ban quản lý đọc và xử lý.</p>
          </div>
          <BoxIllustration />
        </div>
      </section>
      <section className="role-cards" aria-label="Chọn vai trò">
        {entrances.map((role) => (
          <button className="role-card" key={role.id} type="button" onClick={() => onSelect(role.id)}>
            <span className="role-card-title">{role.title}</span>
            <span className="role-card-description">{role.description}</span>
            <span className="role-card-action">{role.action}</span>
          </button>
        ))}
      </section>
      <p className="chooser-note">Đây là bộ chọn giao diện mẫu; hệ thống hiện chưa có đăng nhập và phân quyền ở phía máy chủ.</p>
    </div>
  )
}
