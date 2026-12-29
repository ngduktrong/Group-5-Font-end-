export function countByTopic(feedbacks) {
  const counts = new Map()
  for (const { topic } of feedbacks) {
    if (topic) counts.set(topic, (counts.get(topic) || 0) + 1)
  }
  return counts
}
