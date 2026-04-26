'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { submitTest } from '@/app/actions/submit-test'

export function TestInterface({ 
  applicationId, 
  jobTitle,
  questions 
}: { 
  applicationId: string
  jobTitle: string
  questions: any[] 
}) {
  const router = useRouter()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<any[]>([])
  const [currentAnswer, setCurrentAnswer] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Timing
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now())
  
  // Anti-cheat state
  const [warnings, setWarnings] = useState(0)
  const [isWarningActive, setIsWarningActive] = useState(false)
  const [warningCountdown, setWarningCountdown] = useState(10)
  
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  
  const handleAutoFail = useCallback(async () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    try {
      await submitTest(applicationId, answers, true)
      router.push(`/candidate/test/${applicationId}/result`)
    } catch (err) {
      console.error(err)
      router.push('/candidate/dashboard')
    }
  }, [applicationId, answers, isSubmitting, router])

  // Anti-Cheat Event Listeners
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        triggerWarning()
      } else {
        clearWarning()
      }
    }

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        triggerWarning()
      } else {
        clearWarning()
      }
    }

    const triggerWarning = () => {
      setIsWarningActive(true)
      setWarningCountdown(10)
    }

    const clearWarning = () => {
      setIsWarningActive(false)
      if (timerRef.current) clearInterval(timerRef.current)
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    document.addEventListener('fullscreenchange', handleFullscreenChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  // Warning Countdown Logic
  useEffect(() => {
    if (isWarningActive) {
      timerRef.current = setInterval(() => {
        setWarningCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!)
            handleAutoFail()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
      // If we just recovered from a warning, add a strike
      if (warningCountdown < 10) {
        setWarnings(w => {
          const newWarnings = w + 1
          if (newWarnings >= 3) {
            handleAutoFail()
          }
          return newWarnings
        })
        setWarningCountdown(10) // reset for next time
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isWarningActive, handleAutoFail, warningCountdown])

  const handleNext = async () => {
    const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000)
    const newAnswer = {
      questionId: questions[currentIndex].id,
      answer: currentAnswer,
      timeTaken
    }
    
    const newAnswersList = [...answers, newAnswer]
    setAnswers(newAnswersList)
    setCurrentAnswer('')
    setQuestionStartTime(Date.now())

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      // Submit Test
      setIsSubmitting(true)
      try {
        await submitTest(applicationId, newAnswersList, false)
        if (document.fullscreenElement) {
          await document.exitFullscreen().catch(e => console.log(e))
        }
        router.push(`/candidate/test/${applicationId}/result`)
      } catch (err) {
        console.error(err)
        setIsSubmitting(false)
        alert('Failed to submit test. Please try again.')
      }
    }
  }

  if (isWarningActive) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-red-900 text-white p-4 text-center z-50 fixed inset-0">
        <h1 className="text-6xl font-black mb-6">WARNING</h1>
        <p className="text-2xl mb-8">You have left the test environment!</p>
        <p className="text-xl mb-4">Please return to full screen immediately.</p>
        <div className="text-9xl font-mono font-bold animate-pulse">
          {warningCountdown}
        </div>
        <p className="mt-8 text-red-300">Failure to return will result in automatic submission and failure.</p>
        <button 
          onClick={() => document.documentElement.requestFullscreen()}
          className="mt-8 px-6 py-3 bg-white text-red-900 font-bold rounded-full"
        >
          Return to Full Screen
        </button>
      </div>
    )
  }

  const question = questions[currentIndex]

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 flex flex-col min-h-screen">
      <div className="flex justify-between items-center border-b border-gray-700 pb-4 mb-8">
        <div>
          <h1 className="text-xl font-bold text-gray-200">{jobTitle} Assessment</h1>
          <p className="text-sm text-gray-400">Question {currentIndex + 1} of {questions.length}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-gray-800 px-4 py-2 rounded-md border border-gray-700 text-sm">
            Recommended Time: {question?.time_limit_seconds}s
          </div>
          {warnings > 0 && (
            <div className="bg-red-900/50 text-red-400 px-4 py-2 rounded-md border border-red-800 text-sm font-bold">
              Warnings: {warnings}/3
            </div>
          )}
        </div>
      </div>

      <div className="flex-grow flex flex-col justify-center mb-8">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 shadow-2xl">
          <h2 className="text-2xl font-medium text-white mb-8">{question?.question}</h2>
          
          {question?.type === 'mcq' && question.options && (
            <div className="space-y-3">
              {question.options.map((opt: string, i: number) => (
                <label 
                  key={i} 
                  className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                    currentAnswer === opt 
                      ? 'bg-indigo-900/50 border-indigo-500 text-indigo-100' 
                      : 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-750'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="answer" 
                    value={opt}
                    checked={currentAnswer === opt}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-600 bg-gray-700"
                  />
                  <span className="ml-3 block text-lg">{opt}</span>
                </label>
              ))}
            </div>
          )}

          {question?.type !== 'mcq' && (
            <textarea
              rows={8}
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder="Type your answer here..."
              className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg p-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none font-mono text-lg"
            />
          )}
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-700">
        <button
          onClick={handleNext}
          disabled={!currentAnswer || isSubmitting}
          className="px-8 py-4 bg-indigo-600 text-white rounded-lg font-bold text-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Submitting...' : currentIndex === questions.length - 1 ? 'Finish & Submit' : 'Next Question'}
        </button>
      </div>
    </div>
  )
}
