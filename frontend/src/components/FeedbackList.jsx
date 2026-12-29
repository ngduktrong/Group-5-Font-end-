import TopicEditor from './TopicEditor'

export default function FeedbackList({
  items,
  isLoading,
  error,
  emptyMessage,
  topics = [],
  onTopicSaved,
  onTopicSaveError,
}) {
  if (isLoading) return <p className="state-panel" role="status">Đang tải góp ý…</p>
  if (error) return <p className="error-panel" role="alert">{error}</p>
  if (items.length === 0) return <p className="empty-panel" role="status">{emptyMessage}</p>

  return (
    <ul className="feedback-list-items">
      {items.map((feedback) => {
        const date = new Date(feedback.created_at)
        const formattedDate = Number.isNaN(date.getTime())
          ? 'Thời gian không xác định'
          : new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date)

        return (
          <li className="feedback-card" key={feedback.id}>
            <p className="feedback-content">{feedback.content}</p>
            <div className="feedback-meta">
              {onTopicSaved && topics.length > 0 ? (
                <TopicEditor
                  feedback={feedback}
                  topics={topics}
                  onSaved={onTopicSaved}
                  onSaveError={onTopicSaveError}
                />
              ) : (
                <span className="feedback-topic">{feedback.topic || 'Chưa có chủ đề'}</span>
              )}
              <time dateTime={feedback.created_at}>{formattedDate}</time>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
