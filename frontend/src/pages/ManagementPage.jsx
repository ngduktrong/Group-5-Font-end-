import { useEffect, useState } from 'react'
import FeedbackList from '../components/FeedbackList'
import FeedbackSort from '../components/FeedbackSort'
import PageBanner from '../components/PageBanner'
import TopicIcon from '../components/TopicIcon'
import { listFeedbacks, listTopics } from '../services/feedbackService'
import { countByTopic } from '../utils/countByTopic'
import { getFeedbackSortHint } from '../utils/feedbackSort'

const PAGE_SIZE = 20

function readTopic() {
  return new URLSearchParams(window.location.search).get('topic') || ''
}

// ## Quản lý góp ý, kết hợp lọc chủ đề với sắp xếp và cập nhật chủ đề trên danh sách.
export default function ManagementPage() {
  const [topics, setTopics] = useState([])
  const [topicsError, setTopicsError] = useState('')
  const [selectedTopic, setSelectedTopic] = useState(readTopic)
  const [sort, setSort] = useState('newest')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [feedbacks, setFeedbacks] = useState([])
  const [feedbackCount, setFeedbackCount] = useState(0)
  const [topicTotals, setTopicTotals] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)

  function showToast(type, message) {
    setToast({ type, message, id: Date.now() })
  }

  // ## Đổi chủ đề và đặt lại số thẻ hiển thị, giữ nguyên lựa chọn sắp xếp.
  function changeTopic(topic) {
    const url = new URL(window.location.href)
    if (topic) url.searchParams.set('topic', topic)
    else url.searchParams.delete('topic')
    window.history.replaceState({}, '', url)
    setSelectedTopic(topic)
    setVisibleCount(PAGE_SIZE)
  }

  // ## Đổi thứ tự sắp xếp và quay về trang đầu trước khi tải lại dữ liệu từ API.
  function changeSort(value) {
    setIsLoading(true)
    setSort(value)
    setVisibleCount(PAGE_SIZE)
  }

  function replaceFeedback(saved) {
    const previousTopic = feedbacks.find((item) => item.id === saved.id)?.topic
    setTopicTotals((totals) => {
      if (!totals) return totals
      const byTopic = new Map(totals.byTopic)
      if (previousTopic) byTopic.set(previousTopic, Math.max(0, (byTopic.get(previousTopic) || 0) - 1))
      if (saved.topic) byTopic.set(saved.topic, (byTopic.get(saved.topic) || 0) + 1)
      return { ...totals, byTopic }
    })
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

    listFeedbacks(selectedTopic, { signal: controller.signal, sort })
      .then((result) => {
        if (controller.signal.aborted) return
        setFeedbacks(result.items)
        setFeedbackCount(result.count)
        if (!selectedTopic) setTopicTotals({ all: result.count, byTopic: countByTopic(result.items) })
      })
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setError(loadError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [selectedTopic, sort])

  // Đang lọc mà chưa có số lượng từng chủ đề thì tải thêm danh sách đầy đủ để đếm.
  const needsTotals = Boolean(selectedTopic) && !topicTotals
  useEffect(() => {
    if (!needsTotals) return undefined
    const controller = new AbortController()
    listFeedbacks('', { signal: controller.signal })
      .then((result) => setTopicTotals({ all: result.count, byTopic: countByTopic(result.items) }))
      .catch(() => {}) // Thiếu số lượng thì vẫn lọc được bình thường.
    return () => controller.abort()
  }, [needsTotals])

  const [topTopic, topCount] = [...(topicTotals?.byTopic || [])]
    .filter(([name]) => name && name !== 'Khác')
    .reduce((top, item) => (item[1] > top[1] ? item : top), ['', 0])
  const topicFilters = [{ id: 'all', name: '' }, ...topics]

  return (
    <div className="management-page">
      <PageBanner title="Góp ý của thực tập sinh">
        {topTopic
          ? `Có ${topicTotals.all} góp ý. Nhiều nhất là ${topTopic} với ${topCount} góp ý, chưa tính mục Khác.`
          : 'Đọc, lọc và sửa chủ đề góp ý.'}
      </PageBanner>
      <div className="management-inner">
        <aside className="topic-sidebar">
          {topicsError && <p className="error-panel" role="alert">{topicsError}</p>}
          <div className="topic-filters" role="group" aria-label="Lọc theo chủ đề">
            {topicFilters.map((topic) => {
              const isSelected = selectedTopic === topic.name
              const total = topic.name ? topicTotals?.byTopic.get(topic.name) || 0 : topicTotals?.all
              return (
                <button
                  className={`topic-filter${isSelected ? ' is-selected' : ''}`}
                  key={topic.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => changeTopic(topic.name)}
                >
                  <TopicIcon topic={topic.name} />
                  <span className="topic-filter-name">{topic.name || 'Tất cả'}</span>
                  {topicTotals && <span className="topic-filter-count">{total}</span>}
                </button>
              )
            })}
          </div>
        </aside>

        <section className="management-list" aria-labelledby="management-feedback-title">
          <div className="panel-heading">
            <div>
              <h2 id="management-feedback-title">{selectedTopic || 'Tất cả góp ý'}</h2>
              <p aria-live="polite">
                {!isLoading && !error && feedbackCount > 0 &&
                  `Đang hiện ${Math.min(visibleCount, feedbackCount)}/${feedbackCount}, ${getFeedbackSortHint(sort)}`}
              </p>
            </div>
            <FeedbackSort value={sort} onChange={changeSort} />
          </div>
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
    </div>
  )
}
