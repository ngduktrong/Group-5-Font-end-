import { useEffect, useState } from 'react'
import FeedbackForm from '../components/FeedbackForm'
import { listFeedbacks, listTopics } from '../services/feedbackService'
import '../styles/feedback.css'

export default function FeedbackPage() {
  const [topics, setTopics] = useState([])
  const [selectedTopic, setSelectedTopic] = useState('')
  const [feedbacks, setFeedbacks] = useState([])
  const [feedbackCount, setFeedbackCount] = useState(0)
  const [isLoadingTopics, setIsLoadingTopics] = useState(true)
  const [isLoadingFeedbacks, setIsLoadingFeedbacks] = useState(true)
  const [topicsError, setTopicsError] = useState('')
  const [feedbacksError, setFeedbacksError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadTopics() {
      setIsLoadingTopics(true)
      setTopicsError('')
      try {
        setTopics(await listTopics({ signal: controller.signal }))
      } catch (error) {
        if (error.name !== 'AbortError') {
          setTopicsError(error.message || 'Không thể tải danh sách chủ đề.')
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingTopics(false)
      }
    }

    loadTopics()
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function loadFeedbacks() {
      setIsLoadingFeedbacks(true)
      setFeedbacksError('')
      setFeedbacks([])
      setFeedbackCount(0)
      try {
        const result = await listFeedbacks(selectedTopic, { signal: controller.signal })
        setFeedbacks(result.items)
        setFeedbackCount(result.count)
      } catch (error) {
        if (error.name !== 'AbortError') {
          setFeedbacks([])
          setFeedbackCount(0)
          setFeedbacksError(error.message || 'Không thể tải danh sách góp ý.')
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingFeedbacks(false)
      }
    }

    loadFeedbacks()
    return () => controller.abort()
  }, [selectedTopic, refreshKey])

  function refreshFeedbacks() {
    setRefreshKey((current) => current + 1)
  }

  return (
    <main className="feedback-page">
      <h1>Gửi phản hồi</h1>
      <FeedbackForm onSubmitSuccess={refreshFeedbacks} />

      <section className="feedback-list" aria-labelledby="feedback-list-title">
        <h2 id="feedback-list-title">Danh sách góp ý</h2>
        <div className="feedback-filter">
          <label htmlFor="topic-filter">Lọc theo chủ đề</label>
          <select
            id="topic-filter"
            value={selectedTopic}
            onChange={(event) => setSelectedTopic(event.target.value)}
          >
            <option value="">Tất cả chủ đề</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.name}>
                {topic.name}
              </option>
            ))}
          </select>
        </div>
        {isLoadingTopics && <p role="status">Đang tải chủ đề...</p>}
        {topicsError && <p className="feedback-error" role="alert">{topicsError}</p>}

        <p className="feedback-count" aria-live="polite">
          Số lượng: {feedbackCount}
        </p>
        {isLoadingFeedbacks && <p role="status">Đang tải góp ý...</p>}
        {feedbacksError && <p className="feedback-error" role="alert">{feedbacksError}</p>}
        {!isLoadingFeedbacks && !feedbacksError && feedbacks.length === 0 && (
          <p>Chưa có góp ý nào cho lựa chọn này.</p>
        )}
        {!isLoadingFeedbacks && !feedbacksError && feedbacks.length > 0 && (
          <ul className="feedback-list-items">
            {feedbacks.map((feedback) => (
              <li key={feedback.id} className="feedback-card">
                <p>{feedback.content}</p>
                <div className="feedback-meta">
                  <span>{feedback.topic || 'Chưa có chủ đề'}</span>
                  <time dateTime={feedback.created_at}>
                    {new Date(feedback.created_at).toLocaleString('vi-VN')}
                  </time>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

    </main>
  )
}