import { useEffect, useMemo, useState } from 'react'
import FeedbackList from '../components/FeedbackList'
import FeedbackSort from '../components/FeedbackSort'
import PageBanner from '../components/PageBanner'
import TopicIcon from '../components/TopicIcon'
import { listFeedbacks, listTopics } from '../services/feedbackService'
import { countByTopic } from '../utils/countByTopic'
import { getFeedbackSortHint } from '../utils/feedbackSort'
import { formatDateTime } from '../utils/formatDate'
import { topicStyle } from '../utils/topicColor'
import { countAutoClassified } from '../utils/topicSource'

// ## Hiển thị tổng quan và danh sách góp ý theo chủ đề, thứ tự sắp xếp đã chọn.
export default function OwnerPage() {
  const [topics, setTopics] = useState([])
  const [allFeedbacks, setAllFeedbacks] = useState([])
  const [visibleFeedbacks, setVisibleFeedbacks] = useState([])
  const [visibleCount, setVisibleCount] = useState(0)
  const [selectedTopic, setSelectedTopic] = useState('')
  const [sort, setSort] = useState('newest')
  const [isLoadingTopics, setIsLoadingTopics] = useState(true)
  const [isLoadingFeedbacks, setIsLoadingFeedbacks] = useState(true)
  const [topicsError, setTopicsError] = useState('')
  const [feedbacksError, setFeedbacksError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') {
        setRefreshKey((key) => key + 1)
      }
    }
    const intervalId = window.setInterval(refreshIfVisible, 30_000)
    document.addEventListener('visibilitychange', refreshIfVisible)

    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', refreshIfVisible)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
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
    setFeedbacksError('')

    listFeedbacks(selectedTopic, { signal: controller.signal, sort })
      .then((result) => {
        if (controller.signal.aborted) return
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
  }, [selectedTopic, refreshKey, sort])

  const classifiedCount = useMemo(() => countAutoClassified(allFeedbacks), [allFeedbacks])

  const topicCounts = useMemo(() => countByTopic(allFeedbacks), [allFeedbacks])
  // Thanh dài nhất là chủ đề nhiều góp ý nhất, để dễ so sánh các chủ đề với nhau.
  const largestCount = Math.max(1, ...topicCounts.values())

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

  // Chưa tải được dữ liệu thì hiện gạch ngang, không hiện số 0.
  const hasNoData = allFeedbacks.length === 0 && (isLoadingFeedbacks || Boolean(feedbacksError))

  // ## Lọc theo chủ đề và cuộn tới danh sách, giữ nguyên cách sắp xếp đang dùng.
  function selectTopic(topic) {
    if (topic !== selectedTopic) setIsLoadingFeedbacks(true)
    setSelectedTopic(topic)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('owner-feedback-title')?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  // ## Tải lại danh sách theo thứ tự mới và hiển thị trạng thái chờ trong lúc tải.
  function changeSort(value) {
    setIsLoadingFeedbacks(true)
    setSort(value)
  }

  return (
    <div className="owner-page">
      <PageBanner title="Tổng quan góp ý">
        {lastUpdated
          ? `Tự làm mới mỗi 30 giây. Cập nhật lúc ${formatDateTime(lastUpdated)}.`
          : 'Dữ liệu tự làm mới mỗi 30 giây.'}
      </PageBanner>
      <div className="owner-inner">
        <div className="owner-board">
          <section className="owner-total" aria-label="Tổng quan dữ liệu">
            <p className="total-label">Tổng góp ý</p>
            <p className="total-value">{hasNoData ? '—' : allFeedbacks.length}</p>
            <p className="total-hint">{latestFeedbackAt ? `Mới nhất lúc ${formatDateTime(latestFeedbackAt)}` : ''}</p>
            <dl className="total-details">
              <div>
                <dt>Chủ đề theo dõi</dt>
                <dd>{isLoadingTopics ? '—' : topics.length}</dd>
              </div>
              <div>
                <dt>Tự động gắn chủ đề</dt>
                <dd>
                  {hasNoData ? '—' : classifiedCount}
                  {allFeedbacks.length > 0 && <small> ({Math.round((classifiedCount / allFeedbacks.length) * 100)}%)</small>}
                </dd>
              </div>
              <div>
                <dt>Chưa gắn chủ đề</dt>
                <dd>{hasNoData ? '—' : unassignedCount}</dd>
              </div>
            </dl>
          </section>

          <section className="topic-overview" aria-labelledby="topic-overview-title">
            <h2 id="topic-overview-title">Góp ý theo chủ đề</h2>
            <p>Chọn một chủ đề để lọc danh sách.</p>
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
                      <span className="topic-breakdown-name"><TopicIcon topic={topic.name} />{topic.name}</span>
                      <span className="topic-progress-track" aria-hidden="true">
                        <span className="topic-progress-fill" style={{ ...topicStyle(topic.name), width: `${(count / largestCount) * 100}%` }} />
                      </span>
                      <span className="topic-breakdown-count">
                        <strong>{hasNoData ? '—' : count}</strong>
                        {!hasNoData && ` (${percentage}%)`}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        <section className="owner-feedbacks" aria-labelledby="owner-feedback-title">
          <div className="panel-heading">
            <div>
              <h2 id="owner-feedback-title">{selectedTopic || 'Tất cả góp ý'}</h2>
              <p aria-live="polite">{!isLoadingFeedbacks && !feedbacksError && visibleCount > 0 && `${visibleCount} góp ý, ${getFeedbackSortHint(sort)}.`}</p>
            </div>
            <div className="panel-actions">
              <button className="clear-filter-button" type="button" onClick={() => selectTopic('')} disabled={!selectedTopic}>
                Xem tất cả
              </button>
              <FeedbackSort value={sort} onChange={changeSort} />
            </div>
          </div>
          <FeedbackList
            items={visibleFeedbacks}
            isLoading={isLoadingFeedbacks}
            error={feedbacksError}
            emptyMessage={selectedTopic ? `Chưa có góp ý nào thuộc chủ đề “${selectedTopic}”.` : 'Chưa có góp ý nào. Dữ liệu sẽ xuất hiện tại đây khi được gửi.'}
          />
        </section>
      </div>
    </div>
  )
}
