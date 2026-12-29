// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

afterEach(cleanup)

async function registerAndStart(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Register' }))
  await user.type(screen.getByLabelText('Full name'), 'Alex Student')
  await user.type(screen.getByLabelText('Username'), 'alexstudent')
  await user.type(screen.getByLabelText('Email address'), 'alex@example.com')
  await user.type(screen.getByLabelText('Password'), 'example-password')
  await user.type(screen.getByPlaceholderText('e.g. 1KN23EC024'), '1KN23EC024')
  await user.type(screen.getByLabelText('Branch'), 'Electronics')
  await user.selectOptions(screen.getByLabelText('Current semester'), '3')
  await user.click(screen.getByRole('button', { name: /CONTINUE TO VIBE CHECK/ }))
}

const questionDetails = [
  {
    question: 'Be honest… are you lazy?',
    answers: [
      'Absolutely. I call it energy conservation.',
      "I'm not lazy, I'm on power-saving mode.",
      'Productive? Yes. Consistently? No.',
      "I'm the person who actually gets things done.",
    ],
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
  },
  {
    question: 'When do you start preparing for an exam?',
    answers: [
      "Two weeks before. I'm responsible.",
      'Three days before. Plenty of time.',
      'The night before. Adrenaline is my teacher.',
      'When someone says, “Bro, the exam is today.”',
    ],
  },
  {
    question: 'How productive are you with your phone nearby?',
    answers: [
      'Phone on silent. Focus mode activated.',
      'Just one notification… 45 minutes later.',
      'I unlock my phone and forget why.',
      'My screen time is classified information.',
    ],
  },
  {
    question: "What's your relationship with deadlines?",
    answers: [
      'We respect each other.',
      'I work best under pressure.',
      'Deadline? More like a suggestion.',
      'I submit at 11:59 PM with 11:58 PM confidence.',
    ],
  },
]

describe('registration and Vibe Check', () => {
  it('moves a valid registration to the introduction and starts at question one', async () => {
    const user = userEvent.setup()
    render(<App />)

    await registerAndStart(user)
    expect(screen.getByRole('heading', { name: 'THE HAWKINS VIBE CHECK' })).toBeTruthy()
    expect(screen.getByText(/Preview only\. Your registration and answers/)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /Start the Vibe Check/ }))
    expect(screen.getByRole('heading', { name: questionDetails[0].question })).toBeTruthy()
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('1')
  })

  it('displays all questions and answers, preserves selections, and submits as pending', async () => {
    const user = userEvent.setup()
    render(<App />)
    await registerAndStart(user)
    await user.click(screen.getByRole('button', { name: /Start the Vibe Check/ }))

    for (let questionIndex = 0; questionIndex < questionDetails.length; questionIndex += 1) {
      const current = questionDetails[questionIndex]
      expect(screen.getByRole('heading', { name: current.question })).toBeTruthy()
      current.answers.forEach((answer) => {
        expect(screen.getByRole('radio', { name: answer })).toBeTruthy()
      })

      if (questionIndex === 0) {
        await user.click(screen.getByRole('radio', { name: current.answers[1] }))
        await user.click(screen.getByRole('button', { name: 'Next' }))
        expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('2')
        await user.click(screen.getByRole('button', { name: '← Back' }))
        expect(
          (screen.getByRole('radio', { name: current.answers[1] }) as HTMLInputElement)
            .checked,
        ).toBe(true)
        await user.click(screen.getByRole('button', { name: 'Next' }))
      } else {
        await user.click(screen.getByRole('radio', { name: current.answers[0] }))
        await user.click(
          screen.getByRole('button', {
            name: questionIndex === questionDetails.length - 1 ? 'Submit Application' : 'Next',
          }),
        )
      }
    }

    expect(screen.getByRole('heading', { name: "YOU'RE UNDER OBSERVATION." })).toBeTruthy()
    expect(screen.getByText('APPLICATION STATUS: PENDING')).toBeTruthy()
    expect(screen.getByText(/No application was sent to a server/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Enter the Club' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Night Feed' })).toBeNull()
  }, 15000)

  it('requires an answer before continuing', async () => {
    const user = userEvent.setup()
    render(<App />)
    await registerAndStart(user)
    await user.click(screen.getByRole('button', { name: /Start the Vibe Check/ }))
    await user.click(screen.getByRole('button', { name: 'Next' }))

    expect(screen.getByRole('alert').textContent).toBe('Choose one answer to continue.')
    expect(screen.getByRole('heading', { name: questionDetails[0].question })).toBeTruthy()
  })

  it('returns to registration from the introduction without persisting form values', async () => {
    const user = userEvent.setup()
    render(<App />)
    await registerAndStart(user)
    await user.click(screen.getByRole('button', { name: 'Back to registration' }))

    expect(screen.getByRole('form', { name: 'Student registration' })).toBeTruthy()
    expect((screen.getByLabelText('Full name') as HTMLInputElement).value).toBe('')
  })
})

describe('approved demo preview', () => {
  it('opens the approved welcome only through its explicit demo action and enters the dashboard', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(
      screen.getByRole('button', {
        name: /Development demo: Preview Approved Welcome/,
      }),
    )
    expect(screen.getByRole('heading', { name: 'WELCOME TO THE HAWKINS CLUB!' })).toBeTruthy()
    expect(screen.getByText(/Development demo · Not real approval/)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Enter the Club' }))
    expect(await screen.findByRole('heading', { name: 'Home' })).toBeTruthy()
  })
})

describe('theme preference', () => {
  it('switches themes and restores the saved selection', async () => {
    window.localStorage.clear()
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    await user.click(screen.getByRole('button', { name: 'Switch to light mode' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(window.localStorage.getItem('hawkins-theme')).toBe('light')

    unmount()
    render(<App />)
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
