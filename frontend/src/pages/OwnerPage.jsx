import { useEffect, useMemo, useState } from 'react'
import FeedbackList from '../components/FeedbackList'
import { listFeedbacks, listTopics } from '../services/feedbackService'

export default function OwnerPage() {
  const [topics, setTopics] = useState([])
  const [allFeedbacks, setAllFeedbacks] = useState([])
  const [visibleFeedbacks, setVisibleFeedbacks] = useState([])
  const [visibleCount, setVisibleCount] = useState(0)
  const [selectedTopic, setSelectedTopic] = useState('')
  const [isLoadingTopics, setIsLoadingTopics] = useState(true)
  const [isLoadingFeedbacks, setIsLoadingFeedbacks] = useState(true)
  const [topicsError, setTopicsError] = useState('')
  const [feedbacksError, setFeedbacksError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoadingTopics(true)
    setTopicsError('')

    listTopics({ signal: controller.signal })
      .then(setTopics)
      .catch((error) => {
        if (error.name !== 'AbortError') setTopicsError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingTopics(false)
      })

    return () => controller.abort()
  }, [refreshKey])

  useEffect(() => {
    const controller = new AbortController()
    setIsLoadingFeedbacks(true)
    setFeedbacksError('')

    listFeedbacks(selectedTopic, { signal: controller.signal })
      .then((result) => {
        setVisibleFeedbacks(result.items)
        setVisibleCount(result.count)
        if (!selectedTopic) setAllFeedbacks(result.items)
        setLastUpdated(new Date())
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setVisibleFeedbacks([])
          setVisibleCount(0)
          setFeedbacksError(error.message || 'Không thể tải góp ý. Vui lòng thử lại.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingFeedbacks(false)
      })

    return () => controller.abort()
  }, [selectedTopic, refreshKey])

  const classifiedCount = useMemo(
    () => allFeedbacks.filter((feedback) => feedback.topic_source === 'classified').length,
    [allFeedbacks],
  )

  const topicCounts = useMemo(() => {
    const counts = new Map()
    for (const feedback of allFeedbacks) {
      if (feedback.topic) counts.set(feedback.topic, (counts.get(feedback.topic) || 0) + 1)
    }
    return counts
  }, [allFeedbacks])

  const unassignedCount = useMemo(
    () => allFeedbacks.filter((feedback) => !feedback.topic).length,
    [allFeedbacks],
  )

  const latestFeedbackAt = useMemo(() => {
    const timestamps = allFeedbacks
      .map((feedback) => new Date(feedback.created_at))
      .filter((date) => !Number.isNaN(date.getTime()))
    if (timestamps.length === 0) return null
    const latestTimestamp = timestamps.reduce((latest, date) => Math.max(latest, date.getTime()), 0)
    return new Date(latestTimestamp)
  }, [allFeedbacks])

  function selectTopic(topic) {
    setSelectedTopic(topic)
    document.getElementById('owner-feedback-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function formatDate(date) {
    return date
      ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
      : 'Chưa có dữ liệu'
  }

  return (
    <div className="role-page owner-page">
      <section className="page-hero owner-hero">
        <div>
          <span className="eyebrow">PRODUCT OWNER</span>
          <h1>Chất lượng góp ý, trong tầm mắt.</h1>
          <p>Theo dõi dữ liệu đang có và rà soát nội dung theo từng chủ đề.</p>
          <span className="owner-updated">Cập nhật dữ liệu: {formatDate(lastUpdated)}</span>
        </div>
        <div className="owner-hero-actions">
          <button className="refresh-button" type="button" onClick={() => setRefreshKey((key) => key + 1)} disabled={isLoadingFeedbacks || isLoadingTopics}>
            <span aria-hidden="true">↻</span> Cập nhật
          </button>
          <div className="hero-stamp" aria-hidden="true"><span>PO</span><small>REVIEW</small></div>
        </div>
      </section>

      <section className="owner-metrics" aria-label="Tổng quan dữ liệu">
        <article className="metric-card">
          <span className="metric-icon metric-icon-blue" aria-hidden="true">▤</span>
          <span className="metric-label">Tổng góp ý</span>
          <strong className="metric-value">{isLoadingFeedbacks && allFeedbacks.length === 0 ? '—' : allFeedbacks.length}</strong>
          <span className="metric-hint">{latestFeedbackAt ? `Mới nhất: ${formatDate(latestFeedbackAt)}` : 'Góp ý hiện có trong hệ thống'}</span>
        </article>
        <article className="metric-card">
          <span className="metric-icon metric-icon-green" aria-hidden="true">◈</span>
          <span className="metric-label">Chủ đề theo dõi</span>
          <strong className="metric-value">{isLoadingTopics ? '—' : topics.length}</strong>
          <span className="metric-hint">Danh sách chủ đề đang cấu hình</span>
        </article>
        <article className="metric-card">
          <span className="metric-icon metric-icon-violet" aria-hidden="true">✳</span>
          <span className="metric-label">Tự động gắn chủ đề</span>
          <strong className="metric-value">{isLoadingFeedbacks && allFeedbacks.length === 0 ? '—' : classifiedCount}</strong>
          <span className="metric-hint">{allFeedbacks.length ? `${Math.round((classifiedCount / allFeedbacks.length) * 100)}% tổng góp ý` : 'Có dấu nguồn phân loại tự động'}</span>
        </article>
        <article className="metric-card">
          <span className="metric-icon metric-icon-amber" aria-hidden="true">○</span>
          <span className="metric-label">Chưa gắn chủ đề</span>
          <strong className="metric-value">{isLoadingFeedbacks && allFeedbacks.length === 0 ? '—' : unassignedCount}</strong>
          <span className="metric-hint">Cần rà soát hoặc bổ sung nhãn</span>
        </article>
      </section>

      <section className="quality-note" aria-labelledby="quality-title">
        <span className="quality-note-icon" aria-hidden="true">i</span>
        <div>
          <h2 id="quality-title">Độ chính xác phân loại chưa có số liệu</h2>
          <p>API hiện cung cấp danh sách góp ý và nguồn gắn chủ đề; chưa có kết quả đo trên bộ câu mẫu đã gắn nhãn.</p>
        </div>
      </section>

      <section className="topic-overview content-panel" aria-labelledby="topic-overview-title">
        <div className="panel-heading topic-overview-heading">
          <div>
            <span className="eyebrow">PHÂN BỐ DỮ LIỆU</span>
            <h2 id="topic-overview-title">Góp ý theo chủ đề</h2>
            <p>Chọn một chủ đề để mở danh sách đã lọc.</p>
          </div>
          <span className="topic-total-note">{isLoadingFeedbacks ? 'Đang tải…' : `${allFeedbacks.length} góp ý tổng`}</span>
        </div>
        {topicsError && <p className="error-panel" role="alert">{topicsError}</p>}
        {isLoadingTopics ? (
          <p className="state-panel" role="status">Đang tải chủ đề…</p>
        ) : topics.length === 0 ? (
          <p className="empty-panel" role="status">Chưa có chủ đề nào để theo dõi.</p>
        ) : (
          <div className="topic-breakdown">
            {topics.map((topic) => {
              const count = topicCounts.get(topic.name) || 0
              const percentage = allFeedbacks.length ? Math.round((count / allFeedbacks.length) * 100) : 0
              return (
                <button
                  className={`topic-breakdown-row${selectedTopic === topic.name ? ' is-selected' : ''}`}
                  key={topic.id}
                  type="button"
                  aria-pressed={selectedTopic === topic.name}
                  onClick={() => selectTopic(selectedTopic === topic.name ? '' : topic.name)}
                >
                  <span className="topic-breakdown-topline">
                    <span>{topic.name}</span>
                    <strong>{count}</strong>
                  </span>
                  <span className="topic-progress-track" aria-hidden="true">
                    <span className="topic-progress-fill" style={{ width: `${percentage}%` }} />
                  </span>
                  <span className="topic-breakdown-foot">{percentage}% tổng góp ý</span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      <section className="content-panel" aria-labelledby="owner-feedback-title">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">CHI TIẾT GÓP Ý</span>
            <h2 id="owner-feedback-title">{selectedTopic || 'Tất cả góp ý'}</h2>
            <p>{selectedTopic ? 'Kết quả được tải từ API theo chủ đề đã chọn.' : 'Danh sách đầy đủ, góp ý mới nhất được đưa lên trước.'}</p>
          </div>
          <button className="clear-filter-button" type="button" onClick={() => setSelectedTopic('')} disabled={!selectedTopic}>
            Xem tất cả
          </button>
        </div>
        <div className="list-summary" aria-live="polite">
          <span>{selectedTopic || 'Toàn bộ chủ đề'}</span>
          {!isLoadingFeedbacks && !feedbacksError && <strong>{visibleCount} góp ý</strong>}
        </div>
        <FeedbackList
          items={visibleFeedbacks}
          isLoading={isLoadingFeedbacks}
          error={feedbacksError}
          emptyMessage={selectedTopic ? `Chưa có góp ý nào thuộc chủ đề “${selectedTopic}”.` : 'Chưa có góp ý nào. Dữ liệu sẽ xuất hiện tại đây khi được gửi.'}
        />
      </section>
    </div>
  )
}
