import { topicStyle } from '../utils/topicColor'
import TopicIcon from './TopicIcon'

export default function TopicTag({ topic }) {
  return (
    <span className="feedback-topic" style={topicStyle(topic)}>
      <TopicIcon topic={topic} />
      {topic || 'Chưa có chủ đề'}
    </span>
  )
}
