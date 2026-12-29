import { useEffect, useState } from 'react'
import FeedbackList from '../components/FeedbackList'
import { listFeedbacks, listTopics } from '../services/feedbackService'

const PAGE_SIZE = 20

function readTopic() {
  return new URLSearchParams(window.location.search).get('topic') || ''
}

export default function ManagementPage() {
  const [topics, setTopics] = useState([])
  const [topicsError, setTopicsError] = useState('')
  const [selectedTopic, setSelectedTopic] = useState(readTopic)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [feedbacks, setFeedbacks] = useState([])
  const [feedbackCount, setFeedbackCount] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)

  function showToast(type, message) {
    setToast({ type, message, id: Date.now() })
  }

  function changeTopic(topic) {
    const url = new URL(window.location.href)
    if (topic) url.searchParams.set('topic', topic)
    else url.searchParams.delete('topic')
    window.history.replaceState({}, '', url)
    setSelectedTopic(topic)
    setVisibleCount(PAGE_SIZE)
  }

  function replaceFeedback(saved) {
    if (selectedTopic && saved.topic !== selectedTopic) {
      setFeedbacks((items) => items.filter((item) => item.id !== saved.id))
      setFeedbackCount((count) => Math.max(0, count - 1))
    } else {
      setFeedbacks((items) => items.map((item) => (item.id === saved.id ? saved : item)))
    }
    showToast('success', `Đã cập nhật chủ đề thành “${saved.topic || 'Chưa có chủ đề'}”.`)
  }

  function handleTopicSaveError(message) {
    showToast('error', message || 'Chưa lưu được chủ đề. Vui lòng thử lại.')
  }

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const controller = new AbortController()

    listTopics({ signal: controller.signal })
      .then((items) => {
        setTopics(items)
        const topicInUrl = readTopic()
        if (topicInUrl && !items.some((topic) => topic.name === topicInUrl)) changeTopic('')
      })
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setTopicsError(loadError.message)
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setError('')

    listFeedbacks(selectedTopic, { signal: controller.signal })
      .then((result) => {
        setFeedbacks(result.items)
        setFeedbackCount(result.count)
      })
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setError(loadError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [selectedTopic])

  return (
    <div className="role-page management-page">
      <section className="page-hero management-hero">
        <div>
          <span className="eyebrow">BAN QUẢN LÝ</span>
          <h1>Mọi góp ý, cùng một nơi.</h1>
          <p>Danh sách đầy đủ với nội dung, thời gian gửi và chủ đề đã gắn.</p>
        </div>
        <div className="management-hero-badge" aria-hidden="true"><span>✦</span><small>INBOX</small></div>
      </section>

      <section className="content-panel" aria-labelledby="management-feedback-title">
        <div className="panel-heading management-heading">
          <div>
            <span className="eyebrow">HỘP THƯ</span>
            <h2 id="management-feedback-title">Danh sách góp ý</h2>
            <p>Góp ý mới nhất được hiển thị trước.</p>
          </div>
          <label className="filter-control">
            <span>Lọc theo chủ đề</span>
            <select value={selectedTopic} onChange={(event) => changeTopic(event.target.value)}>
              <option value="">Tất cả chủ đề</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.name}>{topic.name}</option>
              ))}
            </select>
          </label>
        </div>
        {topicsError && <p className="error-panel" role="alert">{topicsError}</p>}
        {toast && (
          <div
            className={`topic-toast ${toast.type === 'error' ? 'is-error' : 'is-success'}`}
            role={toast.type === 'error' ? 'alert' : 'status'}
            aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
          >
            <span className="topic-toast-icon" aria-hidden="true">
              {toast.type === 'error' ? '!' : '✓'}
            </span>
            <span className="topic-toast-message">{toast.message}</span>
            <button
              className="topic-toast-close"
              type="button"
              aria-label="Đóng thông báo"
              onClick={() => setToast(null)}
            >
              ×
            </button>
          </div>
        )}
        <div className="list-summary" aria-live="polite">
          {!isLoading && !error && feedbackCount > 0 && (
            <strong>Đang hiện {Math.min(visibleCount, feedbackCount)}/{feedbackCount} góp ý</strong>
          )}
        </div>
        <FeedbackList
          items={feedbacks.slice(0, visibleCount)}
          isLoading={isLoading}
          error={error}
          emptyMessage={selectedTopic ? `Chưa có góp ý nào thuộc chủ đề “${selectedTopic}”.` : 'Chưa có góp ý nào.'}
          topics={topics}
          onTopicSaved={replaceFeedback}
          onTopicSaveError={handleTopicSaveError}
        />
        {!isLoading && !error && feedbacks.length > visibleCount && (
          <button className="load-more" type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>
            Xem thêm góp ý
          </button>
        )}
      </section>
    </div>
  )
}
