import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { listFeedbacks, listTopics, updateFeedbackTopic } from '../src/services/feedbackService.js'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

test('loads topic choices from the topics API', async () => {
  const topics = [{ id: 1, name: 'Cơ sở vật chất' }]
  let requestUrl
  globalThis.fetch = async (url) => {
    requestUrl = url
    return { ok: true, json: async () => topics }
  }

  assert.deepEqual(await listTopics(), topics)
  assert.equal(requestUrl, '/api/v1/topics')
})

test('filters feedback with an encoded topic and uses API count', async () => {
  const topic = 'Cơ sở vật chất & lịch học'
  const payload = { items: [{ id: 1, content: 'Máy chiếu bị hỏng' }], count: 7 }
  let requestUrl
  globalThis.fetch = async (url) => {
    requestUrl = url
    return { ok: true, json: async () => payload }
  }

  assert.deepEqual(await listFeedbacks(topic), payload)
  assert.equal(new URL(requestUrl, 'http://frontend.test').searchParams.get('topic'), topic)
  assert.match(requestUrl, /%[0-9A-F]{2}/)
})

test('loads all feedback and derives count from the returned array', async () => {
  const items = [{ id: 1 }, { id: 2 }]
  let requestUrl
  globalThis.fetch = async (url) => {
    requestUrl = url
    return { ok: true, json: async () => items }
  }

  assert.deepEqual(await listFeedbacks(), { items, count: 2 })
  assert.equal(requestUrl, '/api/v1/feedbacks')
})

test('preserves the empty filtered result and zero count from the API', async () => {
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ items: [], count: 0 }),
  })

  assert.deepEqual(await listFeedbacks('Không có góp ý'), { items: [], count: 0 })
})

test('surfaces API errors when loading topics', async () => {
  globalThis.fetch = async () => ({
    ok: false,
    json: async () => ({ detail: 'Topics unavailable' }),
  })

  await assert.rejects(listTopics(), { message: 'Topics unavailable' })
})

test('sends the new topic to the update API and returns the saved feedback', async () => {
  const saved = { id: 5, content: 'Mentor trả lời chậm', topic: 'Mentor', original_topic: 'Khác' }
  let request
  globalThis.fetch = async (url, options) => {
    request = { url, ...options }
    return { ok: true, json: async () => saved }
  }

  assert.deepEqual(await updateFeedbackTopic(5, 'Mentor'), saved)
  assert.equal(request.url, '/api/v1/feedbacks/5/topic')
  assert.equal(request.method, 'PATCH')
  assert.equal(request.headers['Content-Type'], 'application/json')
  assert.deepEqual(JSON.parse(request.body), { topic: 'Mentor' })
})

for (const [status, message] of [
  [404, /Không tìm thấy góp ý/],
  [422, /Chủ đề này không còn/],
  [500, /Chưa lưu được chủ đề/],
]) {
  test(`explains a ${status} error when updating a topic`, async () => {
    globalThis.fetch = async () => ({ ok: false, status, json: async () => ({ detail: 'Error' }) })
    await assert.rejects(updateFeedbackTopic(5, 'Mentor'), { message })
  })
}

test('explains a network failure when updating a topic', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('Failed to fetch')
  }
  await assert.rejects(updateFeedbackTopic(5, 'Mentor'), { message: /Không kết nối được/ })
})
