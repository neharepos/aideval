import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function ApplicationDetailsPage({
  params
}: {
  params: { id: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const resolvedParams = await params
  const applicationId = resolvedParams.id

  const { data: application } = await supabase
    .from('applications')
    .select(`
      *, 
      candidate:candidate_id(*),
      job:job_id(title, employer_id),
      test_attempts(*)
    `)
    .eq('id', applicationId)
    .single()

  if (!application || application.job?.employer_id !== user.id) {
    redirect('/employer/dashboard')
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <Link href="/employer/dashboard" className="text-sm text-indigo-600 hover:text-indigo-800 mb-8 inline-block">
        &larr; Back to Dashboard
      </Link>
      
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden mb-8">
        <div className="p-8 border-b border-gray-200 dark:border-gray-700 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{application.candidate?.full_name}</h1>
            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">
              Applying for: <span className="text-indigo-600 dark:text-indigo-400">{application.job?.title}</span>
            </p>
          </div>
          <span className={`px-4 py-2 inline-flex text-sm font-bold rounded-full uppercase
            ${application.status === 'passed' ? 'bg-green-100 text-green-800' : 
              application.status === 'failed' ? 'bg-red-100 text-red-800' : 
              'bg-yellow-100 text-yellow-800'}`}
          >
            {application.status}
          </span>
        </div>
        
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 border-b pb-2">Candidate Profile</h3>
            
            <h4 className="text-sm font-medium text-gray-500 mb-1 mt-4">AI Extracted Skills</h4>
            <div className="flex flex-wrap gap-2 mb-4">
              {application.candidate?.extracted_skills?.map((skill: string, index: number) => (
                <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                  {skill}
                </span>
              ))}
            </div>

            <h4 className="text-sm font-medium text-gray-500 mb-1">Experience</h4>
            <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap mb-4 bg-gray-50 dark:bg-gray-900 p-4 rounded-md border border-gray-100 dark:border-gray-700">
              {application.candidate?.experience}
            </p>

            <h4 className="text-sm font-medium text-gray-500 mb-1">Projects</h4>
            <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap bg-gray-50 dark:bg-gray-900 p-4 rounded-md border border-gray-100 dark:border-gray-700">
              {application.candidate?.projects}
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 border-b pb-2">Test Evaluation</h3>
            
            <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">
                AI Feedback
              </h4>
              <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 text-sm">
                {application.ai_feedback || "No feedback available."}
              </div>
            </div>
            
            {application.test_attempts && application.test_attempts.length > 0 && (
              <div className="mt-8">
                 <h4 className="text-sm font-bold text-gray-500 mb-4">Raw Attempt Data</h4>
                 <pre className="text-xs text-gray-400 overflow-x-auto bg-gray-900 p-4 rounded-md">
                   {JSON.stringify(application.test_attempts[0].answers, null, 2)}
                 </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
