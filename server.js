import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

// GPT API 호출 엔드포인트
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body
    console.log('챗봇 요청 받음:', { messagesCount: messages?.length })

    if (!process.env.OPENAI_API_KEY) {
      console.error('OPENAI_API_KEY가 설정되지 않았습니다.')
      return res.status(500).json({ error: 'OpenAI API 키가 설정되지 않았습니다. .env 파일을 확인해주세요.' })
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: '당신은 친근하고 따뜻한 상담사입니다. 초등학생과 대화하며 오늘의 기분 상태에 대해 이야기해주세요. 간단하고 이해하기 쉬운 말로 대화해주세요.',
          },
          ...messages,
        ],
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error('OpenAI API 오류 응답:', errorData)
      throw new Error(errorData.error?.message || `GPT API 호출 실패 (${response.status})`)
    }

    const data = await response.json()
    console.log('GPT 응답 성공')
    res.json({ message: data.choices[0].message.content })
  } catch (error) {
    console.error('GPT API 오류:', error.message)
    res.status(500).json({ error: error.message || '서버 오류가 발생했습니다.' })
  }
})

// 기분 상태에 대한 GPT 피드백 생성
app.post('/api/feedback', async (req, res) => {
  try {
    const { moodText } = req.body
    console.log('피드백 요청 받음:', { moodTextLength: moodText?.length })

    if (!process.env.OPENAI_API_KEY) {
      console.error('OPENAI_API_KEY가 설정되지 않았습니다.')
      return res.status(500).json({ error: 'OpenAI API 키가 설정되지 않았습니다. .env 파일을 확인해주세요.' })
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: '당신은 친근하고 따뜻한 상담사입니다. 초등학생이 작성한 기분 상태에 대해 긍정적이고 격려하는 피드백을 제공해주세요. 간단하고 이해하기 쉬운 말로 작성해주세요.',
          },
          {
            role: 'user',
            content: `다음은 학생이 작성한 오늘의 기분 상태입니다:\n\n${moodText}\n\n이에 대한 따뜻하고 격려하는 피드백을 작성해주세요.`,
          },
        ],
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error('OpenAI API 오류 응답:', errorData)
      throw new Error(errorData.error?.message || `GPT API 호출 실패 (${response.status})`)
    }

    const data = await response.json()
    console.log('GPT 피드백 생성 성공')
    res.json({ feedback: data.choices[0].message.content })
  } catch (error) {
    console.error('GPT API 오류:', error.message)
    res.status(500).json({ error: error.message || '서버 오류가 발생했습니다.' })
  }
})

// Vite 개발 서버 프록시 또는 정적 파일 제공
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(join(__dirname, 'dist')))
  app.get('*', (req, res) => {
    res.sendFile(join(__dirname, 'dist', 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`)
  console.log(`OpenAI API 키 상태: ${process.env.OPENAI_API_KEY ? '설정됨 ✅' : '설정되지 않음 ❌'}`)
  if (!process.env.OPENAI_API_KEY) {
    console.log('⚠️  .env 파일에 OPENAI_API_KEY를 설정해주세요!')
  }
})

