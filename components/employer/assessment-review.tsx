'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { publishJob } from '@/app/actions/publish-job'

type Question = {
  id: string
  type: 'mcq' | 'short_answer' | 'long_answer' | 'coding'
  question: string
  options?: string[]
  correct_answer: string
  time_limit_seconds: number
}

export function AssessmentReview({ 
  jobId, 
  assessmentId, 
  initialQuestions 
}: { 
  jobId: string
  assessmentId: string
  initialQuestions: Question[] 
}) {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleRemove = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id))
  }

  const handlePublish = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const result = await publishJob(jobId, assessmentId, questions)
      if (result.error) {
        setError(result.error)
      } else {
        router.push('/employer/dashboard')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to publish job')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      {error && <div className="mb-4 p-4 text-red-700 bg-red-100 rounded-md text-sm">{error}</div>}
      
      <div className="space-y-6">
        {questions.map((q, index) => (
          <div key={q.id} className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 relative group">
            <button 
              onClick={() => handleRemove(q.id)}
              className="absolute top-4 right-4 text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity"
              title="Remove Question"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </button>
            
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-indigo-100 text-indigo-800 text-xs font-semibold px-2.5 py-0.5 rounded dark:bg-indigo-900 dark:text-indigo-300 uppercase">
                {q.type.replace('_', ' ')}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {q.time_limit_seconds} seconds
              </span>
            </div>
            
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {index + 1}. {q.question}
            </h3>
            
            {q.type === 'mcq' && q.options && (
              <ul className="list-disc pl-5 mb-4 text-sm text-gray-600 dark:text-gray-300">
                {q.options.map((opt, i) => (
                  <li key={i}>{opt}</li>
                ))}
              </ul>
            )}
            
            <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-md border border-emerald-100 dark:border-emerald-800">
              <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300 mb-1">Expected Answer / Key Points:</p>
              <p className="text-sm text-emerald-700 dark:text-emerald-400">{q.correct_answer}</p>
            </div>
          </div>
        ))}

        {questions.length === 0 && (
          <div className="text-center py-10 text-gray-500 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-dashed border-gray-300 dark:border-gray-700">
            All questions removed. You must have at least one question to publish.
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-end gap-4 border-t pt-6">
        <button
          onClick={() => router.push('/employer/dashboard')}
          className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
        >
          Save as Draft
        </button>
        <button
          onClick={handlePublish}
          disabled={isLoading || questions.length === 0}
          className="px-6 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Publishing...' : 'Publish Job & Assessment'}
        </button>
      </div>
    </div>
  )
}
