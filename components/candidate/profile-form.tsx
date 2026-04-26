'use client'

import { useState } from 'react'
import { extractAndSaveSkills } from '@/app/actions/extract-skills'
import { useRouter } from 'next/navigation'

export function CandidateProfileForm() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    
    try {
      const result = await extractAndSaveSkills(formData)
      if (result.error) {
        setError(result.error)
      } else {
        // Refresh to show dashboard with extracted skills
        router.refresh()
      }
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
      {error && <div className="mb-4 text-red-500 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Full Name
          </label>
          <div className="mt-1">
            <input
              type="text"
              name="full_name"
              id="full_name"
              required
              className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md p-2 border"
              placeholder="e.g. Jane Doe"
            />
          </div>
        </div>

        <div>
          <label htmlFor="experience" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Work Experience
          </label>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Describe your past roles, responsibilities, and achievements.</p>
          <div className="mt-2">
            <textarea
              id="experience"
              name="experience"
              rows={5}
              className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md p-2 border"
              placeholder="e.g. Software Engineer at TechCorp. Developed scalable microservices using Node.js and Docker..."
            />
          </div>
        </div>

        <div>
          <label htmlFor="projects" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Key Projects
          </label>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Highlight any significant projects you've worked on.</p>
          <div className="mt-2">
            <textarea
              id="projects"
              name="projects"
              rows={5}
              className="shadow-sm focus:ring-emerald-500 focus:border-emerald-500 block w-full sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md p-2 border"
              placeholder="e.g. Built an AI-powered job portal using Next.js, Supabase, and Gemini API..."
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:bg-emerald-400"
          >
            {isLoading ? 'Analyzing & Saving...' : 'Save Profile & Extract Skills'}
          </button>
        </div>
      </form>
    </div>
  )
}
