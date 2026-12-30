// ## Cho phép chọn cách sắp xếp; API quyết định thứ tự high, medium, low và thời gian gửi.
export default function FeedbackSort({ value, onChange }) {
  return (
    <label className="feedback-sort">
      <span>Sắp xếp theo</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="newest">Mới nhất</option>
        <option value="priority">Mức ưu tiên (high → medium → low)</option>
      </select>
    </label>
  )
}
