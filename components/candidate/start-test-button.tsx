'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/client'

export function StartTestButton({ applicationId }: { applicationId: string }) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleStart = async () => {
    setIsLoading(true)
    
    try {
      // Attempt to go full screen
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen()
      }
      
      // Update application status to taking_test
      const supabase = createClient()
      await supabase
        .from('applications')
        .update({ status: 'taking_test' })
        .eq('id', applicationId)

      // Navigate to the test page
      router.push(`/candidate/test/${applicationId}`)
    } catch (err) {
      console.error("Fullscreen error or DB error:", err)
      alert("Failed to start test. Please ensure your browser allows full screen mode.")
      setIsLoading(false)
    }
  }

  return (
    <button
      onClick={handleStart}
      disabled={isLoading}
      className="px-8 py-4 border border-transparent text-lg font-bold rounded-full text-white bg-red-600 hover:bg-red-700 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? 'Loading...' : 'I Agree, Start Assessment'}
    </button>
  )
}
