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

  useEffect(() => {
    const controller = new AbortController()

    listTopics({ signal: controller.signal })
      .then(setTopics)
      .catch((error) => {
        if (error.name !== 'AbortError') setTopicsError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingTopics(false)
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setIsLoadingFeedbacks(true)
    setFeedbacksError('')

    listFeedbacks(selectedTopic, { signal: controller.signal })
      .then((result) => {
        setVisibleFeedbacks(result.items)
        setVisibleCount(result.count)
        if (!selectedTopic) setAllFeedbacks(result.items)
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
  }, [selectedTopic])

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

  return (
    <div className="role-page owner-page">
      <section className="page-hero owner-hero">
        <div>
          <span className="eyebrow">PRODUCT OWNER</span>
          <h1>Chất lượng góp ý, trong tầm mắt.</h1>
          <p>Theo dõi dữ liệu đang có và rà soát nội dung theo từng chủ đề.</p>
        </div>
        <div className="hero-stamp" aria-hidden="true"><span>PO</span><small>REVIEW</small></div>
      </section>

      <section className="owner-metrics" aria-label="Tổng quan dữ liệu">
        <article className="metric-card">
          <span className="metric-icon metric-icon-blue" aria-hidden="true">▤</span>
          <span className="metric-label">Tổng góp ý</span>
          <strong className="metric-value">{isLoadingFeedbacks && allFeedbacks.length === 0 ? '—' : allFeedbacks.length}</strong>
          <span className="metric-hint">Góp ý hiện có trong hệ thống</span>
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
          <span className="metric-hint">Có dấu nguồn phân loại tự động</span>
        </article>
      </section>

      <section className="quality-note" aria-labelledby="quality-title">
        <span className="quality-note-icon" aria-hidden="true">i</span>
        <div>
          <h2 id="quality-title">Độ chính xác phân loại chưa có số liệu</h2>
          <p>API hiện cung cấp danh sách góp ý và nguồn gắn chủ đề; chưa có kết quả đo trên bộ câu mẫu đã gắn nhãn.</p>
        </div>
      </section>

      <section className="content-panel" aria-labelledby="owner-feedback-title">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">RÀ SOÁT DỮ LIỆU</span>
            <h2 id="owner-feedback-title">Góp ý theo chủ đề</h2>
            <p>Chọn một chủ đề để xem đúng các góp ý liên quan.</p>
          </div>
          <label className="filter-control">
            <span>Chủ đề</span>
            <select value={selectedTopic} onChange={(event) => setSelectedTopic(event.target.value)} disabled={isLoadingTopics}>
              <option value="">Tất cả chủ đề</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.name}>
                  {topic.name} · {topicCounts.get(topic.name) || 0}
                </option>
              ))}
            </select>
          </label>
        </div>
        {topicsError && <p className="error-panel" role="alert">{topicsError}</p>}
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
