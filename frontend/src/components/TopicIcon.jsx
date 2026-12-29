import { topicStyle } from '../utils/topicColor'

const shapes = {
  'Cơ sở vật chất': <path d="M3 5h18v11H3zM9 20h6M12 16v4" />,
  'Lịch học': <path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4" />,
  'Dự án': <path d="M3 7.5V19h18V7.5zM8.5 7.5V4.5h7v3M3 12.5h18" />,
  Mentor: <path d="M12 11.5a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5zM4.5 20.5c.6-3.8 3.6-5.5 7.5-5.5s6.900 1.700 7.500 5.500" />,
}
const speechBubble = <path d="M4 5h16v11h-8.500L7 20v-4H4zM8 9h8M8 12h5" />

export default function TopicIcon({ topic }) {
  return (
    <svg className="topic-icon" style={topic ? topicStyle(topic) : undefined} viewBox="0 0 24 24" aria-hidden="true">
      {shapes[topic] || speechBubble}
    </svg>
  )
}
