// ## Cho phép chọn mới nhất hoặc ưu tiên hai chiều; API quyết định thứ tự kết quả.
export default function FeedbackSort({ value, onChange }) {
  return (
    <label className="feedback-sort">
      <span>Sắp xếp theo</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="newest">Mới nhất</option>
        <option value="priority">Ưu tiên cao trước</option>
        <option value="priority_asc">Ưu tiên thấp trước</option>
      </select>
    </label>
  )
}
