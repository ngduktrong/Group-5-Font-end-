import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { updateFeedbackTopic } from '../services/feedbackService'

export default function TopicEditor({ feedback, topics, onSaved, onSaveError }) {
  const [isEditing, setIsEditing] = useState(false)
  const [topic, setTopic] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const editButtonRef = useRef(null)
  const selectRef = useRef(null)

  const currentTopic = feedback.topic || ''
  const isKnownTopic = topics.some((item) => item.name === currentTopic)

  // flushSync: phần tử cần focus phải có trên trang trước khi gọi focus().
  function openEditor() {
    flushSync(() => {
      setTopic(currentTopic)
      setError('')
      setIsEditing(true)
    })
    selectRef.current?.focus()
  }

  function closeEditor() {
    flushSync(() => setIsEditing(false))
    editButtonRef.current?.focus()
  }

  async function saveTopic(event) {
    event.preventDefault()
    setIsSaving(true)
    setError('')
    try {
      const saved = await updateFeedbackTopic(feedback.id, topic)
      onSaved(saved)
      closeEditor()
    } catch (saveError) {
      setError(saveError.message)
      onSaveError?.(saveError.message)
    } finally {
      setIsSaving(false)
    }
  }

  if (!isEditing) {
    return (
      <div className="topic-editor">
        <span className="feedback-topic">{currentTopic || 'Chưa có chủ đề'}</span>
        <button className="topic-edit-button" type="button" ref={editButtonRef} onClick={openEditor}>
          Sửa chủ đề
        </button>
      </div>
    )
  }

  return (
    <form className="topic-editor" onSubmit={saveTopic}>
      <select
        aria-label="Chủ đề mới"
        ref={selectRef}
        value={topic}
        disabled={isSaving}
        onChange={(event) => setTopic(event.target.value)}
      >
        {!isKnownTopic && <option value={currentTopic} disabled>{currentTopic || 'Chọn chủ đề'}</option>}
        {topics.map((item) => (
          <option key={item.id} value={item.name}>{item.name}</option>
        ))}
      </select>
      <button className="topic-save-button" type="submit" disabled={isSaving || topic === currentTopic}>
        {isSaving ? 'Đang lưu…' : 'Lưu'}
      </button>
      <button className="topic-edit-button" type="button" disabled={isSaving} onClick={closeEditor}>
        Huỷ
      </button>
      {error && <p className="topic-editor-error" role="alert">{error}</p>}
    </form>
  )
}
