import { useEffect, useState } from 'react'
import FeedbackList from '../components/FeedbackList'
import { listFeedbacks } from '../services/feedbackService'

export default function ManagementPage() {
  const [feedbacks, setFeedbacks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    listFeedbacks('', { signal: controller.signal })
      .then((result) => setFeedbacks(result.items))
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setError(loadError.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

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
          {!isLoading && !error && <span className="total-pill">{feedbacks.length} góp ý</span>}
        </div>
        <FeedbackList
          items={feedbacks}
          isLoading={isLoading}
          error={error}
          emptyMessage="Chưa có góp ý nào. Danh sách sẽ tự cập nhật khi có chia sẻ mới."
        />
      </section>
    </div>
  )
}
