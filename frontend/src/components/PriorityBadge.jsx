const PRIORITY_LABELS = {
  high: 'Cao',
  medium: 'Trung bình',
  low: 'Thấp',
}

export default function PriorityBadge({ priority }) {
  const level = Object.hasOwn(PRIORITY_LABELS, priority) ? priority : 'unknown'

  return (
    <span className={`feedback-priority feedback-priority--${level}`}>
      Ưu tiên: {PRIORITY_LABELS[level] || 'Chưa xác định'}
    </span>
  )
}
