import React, { useState } from 'react'
import InterviewSetup from './components/InterviewSetup'
import InterviewSession from './components/InterviewSession'

function App() {
  const [isInterviewStarted, setIsInterviewStarted] = useState(false)
  const [interviewConfig, setInterviewConfig] = useState(null)

  const handleStartInterview = (config) => {
    setInterviewConfig(config)
    setIsInterviewStarted(true)
  }

  const handleEndInterview = () => {
    setIsInterviewStarted(false)
    setInterviewConfig(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {!isInterviewStarted ? (
        <InterviewSetup onStart={handleStartInterview} />
      ) : (
        <InterviewSession config={interviewConfig} onEnd={handleEndInterview} />
      )}
    </div>
  )
}

export default App
