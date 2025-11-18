# Google Form 연동 프로젝트

Google Form과 연동하여 데이터를 받아올 수 있는 간단한 페이지입니다.

## 기능

1. **기본 메시지 폼**: 이름, 학번, 하고 싶은 말을 입력하여 Google Form에 제출
2. **챗봇과 대화하기**: GPT 챗봇과 오늘의 기분에 대해 대화하고, 대화 내용을 Google Form에 제출
3. **기분 피드백 받기**: 오늘의 기분 상태를 작성하면 GPT가 피드백을 생성하고, 함께 Google Form에 제출

## 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

프로젝트 루트에 `.env` 파일을 생성하고 다음 내용을 추가하세요:

```
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000
```

`your_openai_api_key_here`를 실제 OpenAI API 키로 변경하세요.

### 3. 개발 서버 실행

프론트엔드와 백엔드를 동시에 실행:

```bash
npm run dev:all
```

또는 각각 따로 실행:

```bash
# 터미널 1: 프론트엔드 (Vite)
npm run dev

# 터미널 2: 백엔드 (Express)
npm run server
```

프론트엔드는 `http://localhost:5173`에서 실행되고, 백엔드는 `http://localhost:3000`에서 실행됩니다.

## Google Form Entry Fields

- 이름: `entry.1715830191`
- 학번: `entry.625439113`
- 하고 싶은 말: `entry.1869550222`
- 챗봇 대화 내용: `entry.2026494664`
- 기분 피드백: `entry.293576224`

## 기술 스택

- **프론트엔드**: Vite, Vanilla JavaScript
- **백엔드**: Express.js
- **AI**: OpenAI GPT-3.5-turbo API

