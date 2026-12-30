import { formatDateTime } from '../utils/formatDate'
import TopicEditor from './TopicEditor'
import TopicTag from './TopicTag'
import PriorityBadge from './PriorityBadge'

// ## Hiển thị danh sách góp ý kèm chủ đề, mức ưu tiên và trạng thái tải hoặc lỗi.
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
      {items.map((feedback) => (
        <li className="feedback-card" key={feedback.id}>
          <div className="feedback-card-priority">
            <PriorityBadge priority={feedback.priority} />
          </div>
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
              <TopicTag topic={feedback.topic} />
            )}
            <time dateTime={feedback.created_at}>{formatDateTime(feedback.created_at)}</time>
          </div>
        </li>
      ))}
    </ul>
  )
}
