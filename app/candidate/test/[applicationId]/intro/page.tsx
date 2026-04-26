import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import { StartTestButton } from '@/components/candidate/start-test-button'

export default async function TestIntroPage({
  params
}: {
  params: { applicationId: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const resolvedParams = await params
  const applicationId = resolvedParams.applicationId

  // Verify application belongs to candidate and test is not yet taken
  const { data: application } = await supabase
    .from('applications')
    .select('*, job:job_id(title)')
    .eq('id', applicationId)
    .eq('candidate_id', user.id)
    .single()

  if (!application) {
    redirect('/candidate/dashboard')
  }

  if (application.status === 'passed' || application.status === 'failed') {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Test Already Completed</h1>
        <p className="text-gray-500 mb-8">You have already completed the assessment for this job.</p>
        <a href="/candidate/dashboard" className="text-indigo-600 hover:text-indigo-800">
          Return to Dashboard
        </a>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-indigo-600 px-6 py-8 text-center">
          <h1 className="text-3xl font-bold text-white">Assessment: {application.job?.title}</h1>
          <p className="mt-2 text-indigo-100">Please read the instructions carefully before starting.</p>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded-r-md">
            <h3 className="text-lg font-bold text-red-800 dark:text-red-300 mb-2">Anti-Cheat Rules Enforced</h3>
            <ul className="list-disc pl-5 space-y-2 text-sm text-red-700 dark:text-red-400">
              <li>This test requires <strong>Full Screen</strong> mode.</li>
              <li>Do not exit full screen or switch tabs.</li>
              <li>If you lose focus, a <strong>10-second countdown</strong> will begin. You must return before it reaches zero.</li>
              <li>If you trigger the warning <strong>3 times</strong> or let the timer reach zero, your test will be automatically submitted and marked as <strong>FAILED</strong>.</li>
            </ul>
          </div>
          
          <div className="text-gray-700 dark:text-gray-300 text-sm">
            <p className="mb-2"><strong>Format:</strong> The AI has generated questions specifically tailored to this role. You will be timed per question.</p>
            <p><strong>Evaluation:</strong> Your answers and the time taken will be evaluated by our AI immediately upon submission.</p>
          </div>
          
          <div className="pt-6 border-t border-gray-200 dark:border-gray-700 flex flex-col items-center">
            <p className="text-sm text-gray-500 mb-4 text-center">
              Ensure you have a stable connection and will not be interrupted.
            </p>
            <StartTestButton applicationId={applicationId} />
          </div>
        </div>
      </div>
    </div>
  )
}
