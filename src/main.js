import './style.css'

const FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSeKm-bpbbuBYLuutUELedHhYwwAqmEGsOIvNQaTHsBz6p_VIw/formResponse'

const ENTRY_FIELDS = {
  name: 'entry.1715830191',
  studentId: 'entry.625439113',
  message: 'entry.1869550222',
  chatConversation: 'entry.2026494664',
  moodFeedback: 'entry.293576224',
}

const API_BASE_URL = '/api'

const app = document.querySelector('#app')

app.innerHTML = `
  <main class="main-container">
    <header class="main-header">
      <p class="main-tag">마음 전하기 프로젝트</p>
      <h1>소중한 마음, 여기에 톡! 💌</h1>
      <p>세 가지 방법으로 마음을 전해보세요 ✨</p>
    </header>

    <div class="sections-container">
      <!-- 기본 폼 섹션 -->
      <section class="section-card section-card--pink">
        <h2 class="section-title">📝 기본 메시지</h2>
        <form id="wish-form" class="wish-form">
          <label class="wish-field">
            <span>이름</span>
            <input
              type="text"
              name="${ENTRY_FIELDS.name}"
              placeholder="이름을 적어주세요"
              required
            />
          </label>

          <label class="wish-field">
            <span>학번</span>
            <input
              type="text"
              name="${ENTRY_FIELDS.studentId}"
              placeholder="학번을 적어주세요"
              required
            />
          </label>

          <label class="wish-field wish-field--textarea">
            <span>하고 싶은 말</span>
            <textarea
              name="${ENTRY_FIELDS.message}"
              placeholder="듣고 싶은 응원이나 비밀 메시지를 적어봐요"
              rows="4"
              required
            ></textarea>
          </label>

          <button type="submit" class="wish-button">말풍선 날리기 🚀</button>
          <p id="wish-status" class="wish-status" role="status"></p>
        </form>
      </section>

      <!-- 챗봇 섹션 -->
      <section class="section-card section-card--blue">
        <h2 class="section-title">💬 챗봇과 대화하기</h2>
        <div class="chat-container">
          <div id="chat-messages" class="chat-messages"></div>
          <form id="chat-form" class="chat-form">
            <input
              type="text"
              id="chat-input"
              placeholder="오늘 기분이 어때요?"
              required
            />
            <button type="submit" class="chat-button">전송 ✨</button>
          </form>
          <button id="chat-submit-btn" class="wish-button" style="display: none; margin-top: 0.5rem;">
            대화 내용 제출하기 📤
          </button>
          <p id="chat-status" class="wish-status" role="status"></p>
        </div>
      </section>

      <!-- 기분 피드백 섹션 -->
      <section class="section-card section-card--green">
        <h2 class="section-title">😊 기분 피드백 받기</h2>
        <form id="mood-form" class="wish-form">
          <label class="wish-field wish-field--textarea">
            <span>오늘의 기분 상태</span>
            <textarea
              id="mood-text"
              placeholder="오늘 하루 기분이 어땠는지 자유롭게 적어보세요"
              rows="5"
              required
            ></textarea>
          </label>

          <button type="submit" class="wish-button">피드백 받기 🌟</button>
          <div id="feedback-result" class="feedback-result" style="display: none;">
            <h3>GPT의 따뜻한 피드백 💝</h3>
            <div id="feedback-content" class="feedback-content"></div>
            <button id="feedback-submit-btn" class="wish-button" style="margin-top: 0.5rem;">
              피드백과 함께 제출하기 📤
            </button>
          </div>
          <p id="mood-status" class="wish-status" role="status"></p>
        </form>
      </section>
    </div>
  </main>
`

// 기본 폼 처리
const form = document.querySelector('#wish-form')
const status = document.querySelector('#wish-status')

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  status.textContent = '내 마음을 전송 중이에요... ⏳'

  try {
    const formData = new FormData(form)
    await fetch(FORM_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: formData,
    })

    status.textContent = '완료! 마음이 무사히 도착했을 거예요 💌'
    form.reset()
  } catch (error) {
    console.error('Google Form 전송 오류', error)
    status.textContent = '앗, 잠깐 문제가 생겼어요. 다시 시도해 볼까요? 😢'
  }
})

// 챗봇 기능
const chatMessages = document.querySelector('#chat-messages')
const chatForm = document.querySelector('#chat-form')
const chatInput = document.querySelector('#chat-input')
const chatSubmitBtn = document.querySelector('#chat-submit-btn')
const chatStatus = document.querySelector('#chat-status')
let chatConversation = []

function addChatMessage(text, isUser = false) {
  const messageDiv = document.createElement('div')
  messageDiv.className = `chat-message ${isUser ? 'chat-message--user' : 'chat-message--bot'}`
  messageDiv.textContent = text
  chatMessages.appendChild(messageDiv)
  chatMessages.scrollTop = chatMessages.scrollHeight
}

chatForm.addEventListener('submit', async (event) => {
  event.preventDefault()
  const userMessage = chatInput.value.trim()
  if (!userMessage) return

  addChatMessage(userMessage, true)
  chatConversation.push({ role: 'user', content: userMessage })
  chatInput.value = ''
  chatStatus.textContent = '챗봇이 생각 중이에요... 🤔'

  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: chatConversation }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || '챗봇 응답 실패')
    }

    if (data.message) {
      addChatMessage(data.message, false)
      chatConversation.push({ role: 'assistant', content: data.message })
      chatStatus.textContent = ''
      chatSubmitBtn.style.display = 'block'
    } else {
      throw new Error('응답 형식이 올바르지 않습니다')
    }
  } catch (error) {
    console.error('챗봇 오류:', error)
    chatStatus.textContent = `앗, 문제가 생겼어요: ${error.message} 😢`
  }
})

chatSubmitBtn.addEventListener('click', async () => {
  const conversationText = chatConversation
    .map((msg) => `${msg.role === 'user' ? '나' : '챗봇'}: ${msg.content}`)
    .join('\n\n')

  chatStatus.textContent = '대화 내용을 전송 중이에요... ⏳'

  try {
    const formData = new FormData()
    formData.append(ENTRY_FIELDS.chatConversation, conversationText)

    await fetch(FORM_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: formData,
    })

    chatStatus.textContent = '완료! 대화 내용이 전달되었어요 💌'
    chatMessages.innerHTML = ''
    chatConversation = []
    chatSubmitBtn.style.display = 'none'
  } catch (error) {
    console.error('Google Form 전송 오류', error)
    chatStatus.textContent = '앗, 문제가 생겼어요. 다시 시도해 볼까요? 😢'
  }
})

// 기분 피드백 기능
const moodForm = document.querySelector('#mood-form')
const moodText = document.querySelector('#mood-text')
const feedbackResult = document.querySelector('#feedback-result')
const feedbackContent = document.querySelector('#feedback-content')
const feedbackSubmitBtn = document.querySelector('#feedback-submit-btn')
const moodStatus = document.querySelector('#mood-status')
let currentMoodText = ''
let currentFeedback = ''

moodForm.addEventListener('submit', async (event) => {
  event.preventDefault()
  currentMoodText = moodText.value.trim()
  if (!currentMoodText) return

  moodStatus.textContent = 'GPT가 따뜻한 피드백을 작성 중이에요... ⏳'

  try {
    const response = await fetch(`${API_BASE_URL}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moodText: currentMoodText }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || '피드백 생성 실패')
    }

    if (data.feedback) {
      currentFeedback = data.feedback
      feedbackContent.textContent = currentFeedback
      feedbackResult.style.display = 'block'
      moodStatus.textContent = ''
    } else {
      throw new Error('응답 형식이 올바르지 않습니다')
    }
  } catch (error) {
    console.error('피드백 오류:', error)
    moodStatus.textContent = `앗, 문제가 생겼어요: ${error.message} 😢`
  }
})

feedbackSubmitBtn.addEventListener('click', async () => {
  const submissionText = `[기분 상태]\n${currentMoodText}\n\n[GPT 피드백]\n${currentFeedback}`

  moodStatus.textContent = '피드백을 전송 중이에요... ⏳'

  try {
    const formData = new FormData()
    formData.append(ENTRY_FIELDS.moodFeedback, submissionText)

    await fetch(FORM_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: formData,
    })

    moodStatus.textContent = '완료! 피드백이 전달되었어요 💌'
    moodText.value = ''
    feedbackResult.style.display = 'none'
    currentMoodText = ''
    currentFeedback = ''
  } catch (error) {
    console.error('Google Form 전송 오류', error)
    moodStatus.textContent = '앗, 문제가 생겼어요. 다시 시도해 볼까요? 😢'
  }
})
