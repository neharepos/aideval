'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { applyForJob } from '@/app/actions/apply-job'

export function ApplyButton({ jobId }: { jobId: string }) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleApply = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const result = await applyForJob(jobId)
      if (result.error) {
        if (result.redirect) {
          router.push(result.redirect)
        } else {
          setError(result.error)
        }
      } else if (result.applicationId) {
        // Redirect to the test instructions page
        router.push(`/candidate/test/${result.applicationId}/intro`)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to apply')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-end">
      {error && <div className="mb-4 text-red-500 text-sm">{error}</div>}
      <button
        onClick={handleApply}
        disabled={isLoading}
        className="px-8 py-3 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? 'Processing...' : 'Apply & Take Assessment'}
      </button>
      <p className="mt-2 text-xs text-gray-500">
        You will be redirected to an AI-proctored test environment.
      </p>
    </div>
  )
}
