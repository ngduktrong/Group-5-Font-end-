// Backend ghi 'llm' hoặc 'keyword'; 'classified' là giá trị của dữ liệu cũ.
const AUTO_SOURCES = ['llm', 'keyword', 'classified']

export function countAutoClassified(feedbacks) {
  return feedbacks.filter((feedback) => AUTO_SOURCES.includes(feedback.topic_source)).length
}
