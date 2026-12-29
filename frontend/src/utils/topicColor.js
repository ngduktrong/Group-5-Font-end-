// Màu đi theo chủ đề ở mọi trang. "Khác" và chủ đề lạ dùng màu xám.
const colors = {
  'Cơ sở vật chất': '#4a7ab8',
  'Lịch học': '#c4657f',
  'Dự án': '#5bb795',
  Mentor: '#e2aa55',
}

export function topicStyle(topic) {
  return { '--topic': colors[topic] || '#a3abb6' }
}
