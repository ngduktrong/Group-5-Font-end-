// ## Mô tả đúng chiều ưu tiên đang chọn, giữ quy tắc mới nhất trước trong cùng mức.
export function getFeedbackSortHint(sort) {
  if (sort === 'priority') return 'ưu tiên cao ở trên'
  if (sort === 'priority_asc') return 'ưu tiên thấp ở trên'
  return 'mới nhất ở trên'
}
