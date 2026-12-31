// ## Cho phép chọn mới nhất hoặc ưu tiên hai chiều; API quyết định thứ tự kết quả.
export default function FeedbackSort({ value, onChange }) {
  return (
    <label className="feedback-sort">
      <span>Sắp xếp theo</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="newest">Mới nhất</option>
        <option value="priority">Mức ưu tiên (high → medium → low)</option>
        <option value="priority_asc">Mức ưu tiên (low → medium → high)</option>
      </select>
    </label>
  )
}
