// ## Mô tả đúng chiều ưu tiên đang chọn, giữ quy tắc mới nhất trước trong cùng mức.
export function getFeedbackSortHint(sort) {
  if (sort === 'priority') return 'high → medium → low; cùng mức thì mới nhất trước'
  if (sort === 'priority_asc') return 'low → medium → high; cùng mức thì mới nhất trước'
  return 'mới nhất ở trên'
}
