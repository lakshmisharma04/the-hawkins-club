import { useState, type ReactNode } from 'react'
import q1Background from '../assets/q-1.jpeg'
import q2Background from '../assets/q-2.jpeg'
import q3Background from '../assets/q-3.jpeg'
import q4Background from '../assets/q-4.jpeg'
import q5Background from '../assets/q-5.jpeg'
import pendingBackground from '../assets/in-progress application.jpeg'

export type VibeAnswers = (number | null)[]

type OnboardingProps = {
  answers: VibeAnswers
  onAnswer: (questionIndex: number, answerIndex: number) => void
  onBackToRegistration: () => void
  onSubmitApplication: () => void
  themeControl?: ReactNode
}

type VibeQuestion = {
  question: string
  answers: [string, string, string, string]
  background: string
}

const questions: VibeQuestion[] = [
  {
    question: 'Be honest… are you lazy?',
    answers: [
      'Absolutely. I call it energy conservation.',
      "I'm not lazy, I'm on power-saving mode.",
      'Productive? Yes. Consistently? No.',
      "I'm the person who actually gets things done.",
    ],
    background: q1Background,
  },
  {
    question:
      'Do you spend the whole day binge-watching series, vegging out, or doing absolutely nothing?',
    answers: [
      "One episode… and suddenly it's 4 AM.",
      'My watchlist is longer than my syllabus.',
      'I stare at the screen while deciding what to watch.',
      'I barely have time to breathe, let alone binge-watch.',
    ],
    background: q2Background,
  },
  {
    question: 'When do you start preparing for an exam?',
    answers: [
      "Two weeks before. I'm responsible.",
      'Three days before. Plenty of time.',
      'The night before. Adrenaline is my teacher.',
      'When someone says, “Bro, the exam is today.”',
    ],
    background: q3Background,
  },
  {
    question: 'How productive are you with your phone nearby?',
    answers: [
      'Phone on silent. Focus mode activated.',
      'Just one notification… 45 minutes later.',
      'I unlock my phone and forget why.',
      'My screen time is classified information.',
    ],
    background: q4Background,
  },
  {
    question: "What's your relationship with deadlines?",
    answers: [
      'We respect each other.',
      'I work best under pressure.',
      'Deadline? More like a suggestion.',
      'I submit at 11:59 PM with 11:58 PM confidence.',
    ],
    background: q5Background,
  },
]

export function VibeCheck({
  answers,
  onAnswer,
  onBackToRegistration,
  onSubmitApplication,
  themeControl,
}: OnboardingProps) {
  const [activeQuestion, setActiveQuestion] = useState<number | null>(null)
  const [validationMessage, setValidationMessage] = useState('')

  function chooseAnswer(questionIndex: number, answerIndex: number) {
    onAnswer(questionIndex, answerIndex)
    setValidationMessage('')
  }

  function advance() {
    if (activeQuestion === null) {
      setActiveQuestion(0)
      setValidationMessage('')
      return
    }

    if (answers[activeQuestion] === null || answers[activeQuestion] === undefined) {
      setValidationMessage('Choose one answer to continue.')
      return
    }

    setValidationMessage('')
    if (activeQuestion === questions.length - 1) {
      onSubmitApplication()
    } else {
      setActiveQuestion(activeQuestion + 1)
    }
  }

  function goBack() {
    setValidationMessage('')
    if (activeQuestion === null || activeQuestion === 0) {
      setActiveQuestion(null)
    } else {
      setActiveQuestion(activeQuestion - 1)
    }
  }

  if (activeQuestion === null) {
    return (
      <main className="onboarding-screen vibe-intro">
        <div className="onboarding-shade" aria-hidden="true" />
        <header className="onboarding-header">
          <span className="onboarding-wordmark">The Hawkins Club</span>
          <div className="onboarding-header-actions">
            {themeControl}
            <span className="preview-tag">Preview only</span>
          </div>
        </header>
        <section className="onboarding-panel intro-panel" aria-labelledby="vibe-title">
          <p className="onboarding-eyebrow">A five-question campus check-in</p>
          <h1 id="vibe-title">THE HAWKINS VIBE CHECK</h1>
          <p className="intro-lede">
            Five questions. Zero judgment. Questionable life choices encouraged.
          </p>
          <div className="onboarding-copy">
            <p>
              Let&apos;s check your vibe. Are you a professional procrastinator, a
              certified couch potato, or secretly the most responsible person
              on campus?
            </p>
            <p>
              There are no right or wrong answers. Your choices won&apos;t affect
              your registration, verification, or approval. Just be yourself.
              Or don&apos;t. We&apos;re watching. 👀
            </p>
          </div>
          <div className="onboarding-actions">
            <button className="onboarding-secondary" type="button" onClick={onBackToRegistration}>
              Back to registration
            </button>
            <button className="onboarding-primary" type="button" onClick={advance}>
              Start the Vibe Check <span aria-hidden="true">→</span>
            </button>
          </div>
          <p className="preview-disclaimer">
            Preview only. Your registration and answers are not sent or saved.
          </p>
        </section>
      </main>
    )
  }

  const question = questions[activeQuestion]

  return (
    <main
      className="onboarding-screen question-screen"
      style={{
        backgroundImage: `linear-gradient(90deg, rgba(5, 6, 9, 0.89), rgba(7, 8, 12, 0.68)), linear-gradient(0deg, rgba(5, 6, 9, 0.86), transparent 80%), url("${question.background}")`,
      }}
    >
      <header className="onboarding-header">
        <span className="onboarding-wordmark">The Hawkins Club</span>
        <div className="onboarding-header-actions">
          {themeControl}
          <span className="preview-tag">Preview only</span>
        </div>
      </header>
      <section className="onboarding-panel question-panel" aria-labelledby="question-title">
        <div className="progress-meta">
          <p className="onboarding-eyebrow">
            QUESTION {activeQuestion + 1} OF {questions.length}
          </p>
          <span>{Math.round(((activeQuestion + 1) / questions.length) * 100)}%</span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Vibe Check progress"
          aria-valuemin={1}
          aria-valuemax={questions.length}
          aria-valuenow={activeQuestion + 1}
        >
          <span style={{ width: `${((activeQuestion + 1) / questions.length) * 100}%` }} />
        </div>
        <h1 id="question-title" className="question-title">{question.question}</h1>
        <fieldset className="answer-group">
          <legend className="visually-hidden">Choose one answer</legend>
          {question.answers.map((answer, answerIndex) => {
            const inputId = `question-${activeQuestion + 1}-answer-${answerIndex + 1}`
            return (
              <label
                className={`answer-option${answers[activeQuestion] === answerIndex ? ' selected' : ''}`}
                htmlFor={inputId}
                key={answer}
              >
                <input
                  id={inputId}
                  type="radio"
                  name={`question-${activeQuestion + 1}`}
                  value={answerIndex}
                  checked={answers[activeQuestion] === answerIndex}
                  onChange={() => chooseAnswer(activeQuestion, answerIndex)}
                />
                <span className="answer-marker" aria-hidden="true" />
                <span>{answer}</span>
              </label>
            )
          })}
        </fieldset>
        {validationMessage ? (
          <p className="answer-error" role="alert">{validationMessage}</p>
        ) : null}
        <div className="onboarding-actions question-actions">
          <button className="onboarding-secondary" type="button" onClick={goBack}>
            ← Back
          </button>
          <button className="onboarding-primary" type="button" onClick={advance}>
            {activeQuestion === questions.length - 1 ? 'Submit Application' : 'Next'}
            {activeQuestion !== questions.length - 1 ? <span aria-hidden="true">→</span> : null}
          </button>
        </div>
        <p className="preview-disclaimer">
          For entertainment only. Your answers do not affect approval or access.
        </p>
      </section>
    </main>
  )
}

type ResultScreenProps = {
  onReturn: () => void
  themeControl?: ReactNode
}

export function ApplicationPending({ onReturn, themeControl }: ResultScreenProps) {
  return (
    <main
      className="onboarding-screen result-screen pending-screen"
      style={{
        backgroundImage: `linear-gradient(90deg, rgba(5, 6, 9, 0.9), rgba(7, 8, 12, 0.72)), linear-gradient(0deg, rgba(5, 6, 9, 0.88), transparent 82%), url("${pendingBackground}")`,
      }}
    >
      <header className="onboarding-header">
        <span className="onboarding-wordmark">The Hawkins Club</span>
        <div className="onboarding-header-actions">
          {themeControl}
          <span className="preview-tag">Frontend demonstration</span>
        </div>
      </header>
      <section className="onboarding-panel result-panel" aria-labelledby="pending-title">
        <p className="onboarding-eyebrow">The Hawkins monitoring zone</p>
        <h1 id="pending-title">YOU&apos;RE UNDER OBSERVATION.</h1>
        <div className="onboarding-copy">
          <p>This screen demonstrates the Hawkins pending state.</p>
          <p>
            In a connected product, a trusted administrator would review the
            submitted student information before campus access is considered.
          </p>
          <p>
            Until then? Go binge-watch that series. Veg out on the couch. Stare
            at the ceiling. Do absolutely nothing. Seriously. We don&apos;t care.
            We&apos;ll be here. 👀
          </p>
        </div>
        <p className="application-status">APPLICATION STATUS: PENDING</p>
        <p className="preview-disclaimer">
          Demonstration only. No application was sent to a server and approval
          has not been granted.
        </p>
        <div className="onboarding-actions">
          <button className="onboarding-secondary" type="button" onClick={onReturn}>
            Return to sign in
          </button>
        </div>
      </section>
    </main>
  )
}

export function ApprovedWelcome({
  onEnter,
  themeControl,
}: {
  onEnter: () => void
  themeControl?: ReactNode
}) {
  return (
    <main className="onboarding-screen result-screen approved-screen">
      <div className="onboarding-shade" aria-hidden="true" />
      <header className="onboarding-header">
        <span className="onboarding-wordmark">The Hawkins Club</span>
        <div className="onboarding-header-actions">
          {themeControl}
          <span className="preview-tag">Development demo · Not real approval</span>
        </div>
      </header>
      <section className="onboarding-panel result-panel" aria-labelledby="approved-title">
        <p className="onboarding-eyebrow">Signal received</p>
        <h1 id="approved-title">WELCOME TO THE HAWKINS CLUB!</h1>
        <div className="onboarding-copy">
          <p>This demo shows the welcome screen a member might see after approval.</p>
          <p>
            Explore the sample campus feed, find your people, and share what
            might be happening around Hawkins.
          </p>
          <p>
            And yes, we know. It&apos;s Stranger Things-inspired. We weren&apos;t
            exactly subtle about it. 😏
          </p>
          <p>Welcome to Hawkins. Try not to open any portals.</p>
        </div>
        <p className="preview-disclaimer">
          This is a development preview only. It does not change account status
          or grant approval.
        </p>
        <div className="onboarding-actions">
          <button className="onboarding-primary" type="button" onClick={onEnter}>
            Enter the Club <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>
    </main>
  )
}
