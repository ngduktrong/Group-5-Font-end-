const PRIORITY_LABELS = {
  high: 'high',
  medium: 'medium',
  low: 'low',
}

// ## Hiển thị mức ưu tiên từ API; dùng nhãn trung tính khi dữ liệu thiếu hoặc không hợp lệ.
export default function PriorityBadge({ priority }) {
  const level = Object.hasOwn(PRIORITY_LABELS, priority) ? priority : 'unknown'

  return (
    <span className={`feedback-priority feedback-priority--${level}`}>
      {PRIORITY_LABELS[level] || 'Chưa xác định'}
    </span>
  )
}
