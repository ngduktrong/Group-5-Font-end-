import { useEffect, useState } from 'react'
import DashboardPage from './pages/DashboardPage'
import InternPage from './pages/intern/InternPage'

export default function App() {
  const [path, setPath] = useState(window.location.pathname)

  useEffect(() => {
    function handlePopState() {
      setPath(window.location.pathname)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  function navigate(nextPath) {
    window.history.pushState({}, '', nextPath)
    setPath(nextPath)
  }

  if (path === '/intern') {
    return <InternPage onNavigateDashboard={() => navigate('/')} />
  }

  return <DashboardPage onNavigateIntern={() => navigate('/intern')} />
}
