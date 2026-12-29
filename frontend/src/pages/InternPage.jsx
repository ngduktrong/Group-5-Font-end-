import BoxIllustration from '../components/BoxIllustration'
import FeedbackForm from '../components/FeedbackForm'
import TopicIcon from '../components/TopicIcon'
import { submitInternFeedback } from '../services/feedbackService'

const suggestions = [
  ['Cơ sở vật chất', 'Phòng, máy, mạng'],
  ['Lịch học', 'Giờ giấc, trùng lịch'],
  ['Dự án', 'Khối lượng, phân công'],
  ['Mentor', 'Hỗ trợ, phản hồi'],
]

export default function InternPage() {
  return (
    <div className="intern-page">
      <div className="intern-inner">
        <section className="intern-side">
          <h1>Chia sẻ điều bạn muốn cải thiện</h1>
          <h2>Bạn có thể nói về bất cứ điều gì, ví dụ</h2>
          <ul>
            {suggestions.map(([topic, examples]) => (
              <li key={topic}>
                <TopicIcon topic={topic} />
                <div>
                  <strong>{topic}</strong>
                  <span>{examples}</span>
                </div>
              </li>
            ))}
          </ul>
          <BoxIllustration />
        </section>
        <FeedbackForm submitAction={submitInternFeedback} />
      </div>
    </div>
  )
}
