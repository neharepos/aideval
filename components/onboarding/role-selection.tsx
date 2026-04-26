'use client'

import { useState } from 'react'
import { createClient } from '@/lib/client'
import { useRouter } from 'next/navigation'

export function RoleSelection() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSelectRole = async (role: 'employer' | 'candidate') => {
    setIsLoading(true)
    setError(null)
    const supabase = createClient()

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ role, is_onboarded: true })
        .eq('id', user.id)

      if (updateError) throw updateError

      router.push(`/${role}/dashboard`)
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to update role.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 mt-10">
      {error && <div className="col-span-1 sm:col-span-2 text-red-500 text-center">{error}</div>}
      
      {/* Employer Card */}
      <div 
        className={`relative rounded-2xl border ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-indigo-500 hover:shadow-xl'} border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 shadow-sm transition-all`}
        onClick={() => !isLoading && handleSelectRole('employer')}
      >
        <div className="flex items-center justify-center w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full mb-6 mx-auto">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
          </svg>
        </div>
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white text-center mb-3">I'm an Employer</h3>
        <p className="text-gray-500 dark:text-gray-400 text-center">
          I want to post jobs and find the best AI-vetted candidates for my company.
        </p>
      </div>

      {/* Candidate Card */}
      <div 
        className={`relative rounded-2xl border ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-emerald-500 hover:shadow-xl'} border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 shadow-sm transition-all`}
        onClick={() => !isLoading && handleSelectRole('candidate')}
      >
        <div className="flex items-center justify-center w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full mb-6 mx-auto">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
          </svg>
        </div>
        <h3 className="text-2xl font-semibold text-gray-900 dark:text-white text-center mb-3">I'm a Candidate</h3>
        <p className="text-gray-500 dark:text-gray-400 text-center">
          I want to apply for jobs and take AI-powered assessments to showcase my skills.
        </p>
      </div>
    </div>
  )
}
