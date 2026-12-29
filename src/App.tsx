import { useState } from 'react'
import { Dashboard } from './pages/Dashboard'
import { Landing } from './pages/Landing'
import {
  ApplicationPending,
  ApprovedWelcome,
  VibeCheck,
  type VibeAnswers,
} from './pages/Onboarding'
import { ThemeProvider, ThemeToggle } from './components/ThemeProvider'
import './App.css'

type AppView = 'landing' | 'vibe-check' | 'pending' | 'approved' | 'dashboard'
type LandingMode = 'login' | 'register'

function AppContent() {
  const [view, setView] = useState<AppView>('landing')
  const [landingMode, setLandingMode] = useState<LandingMode>('login')
  const [answers, setAnswers] = useState<VibeAnswers>([null, null, null, null, null])

  if (view === 'dashboard') {
    return <Dashboard onLeave={() => {
      setLandingMode('login')
      setView('landing')
    }} />
  }

  if (view === 'vibe-check') {
    return (
      <VibeCheck
        answers={answers}
        themeControl={<ThemeToggle />}
        onAnswer={(questionIndex, answerIndex) => {
          setAnswers((current) =>
            current.map((answer, index) =>
              index === questionIndex ? answerIndex : answer,
            ),
          )
        }}
        onBackToRegistration={() => {
          setAnswers([null, null, null, null, null])
          setLandingMode('register')
          setView('landing')
        }}
        onSubmitApplication={() => {
          setAnswers([null, null, null, null, null])
          setLandingMode('login')
          setView('pending')
        }}
      />
    )
  }

  if (view === 'pending') {
    return (
      <ApplicationPending
        themeControl={<ThemeToggle />}
        onReturn={() => {
          setLandingMode('login')
          setView('landing')
        }}
      />
    )
  }

  if (view === 'approved') {
    return <ApprovedWelcome onEnter={() => setView('dashboard')} themeControl={<ThemeToggle />} />
  }

  return (
    <Landing
      initialMode={landingMode}
      themeControl={<ThemeToggle />}
      onEnter={() => setView('dashboard')}
      onContinueRegistration={() => {
        setAnswers([null, null, null, null, null])
        setView('vibe-check')
      }}
      onPreviewApproved={() => setView('approved')}
    />
  )
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}

export default App
