import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import { AssessmentReview } from '@/components/employer/assessment-review'

export default async function AssessmentReviewPage({
  params
}: {
  params: { id: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Await params to avoid Next.js sync params warning in App Router
  const resolvedParams = await params
  const jobId = resolvedParams.id

  const { data: job, error } = await supabase
    .from('jobs')
    .select('*, assessments(*)')
    .eq('id', jobId)
    .single()

  if (error) {
    console.error("Error fetching job/assessment:", error)
    redirect('/employer/dashboard')
  }

  if (!job || job.employer_id !== user.id) {
    redirect('/employer/dashboard')
  }

  // Handle both array and single object response for assessments join
  const assessment = Array.isArray(job.assessments) ? job.assessments[0] : job.assessments

  if (!assessment) {
    console.log("Job data found but no assessment join:", job)
    return <div className="p-10 text-center text-red-500">Assessment not found. Please try again or contact support.</div>
  }

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="mb-8 border-b pb-5">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Review Assessment for {job.title}</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Our AI generated the following questions based on your job description. 
          Review, edit, or remove questions before publishing the job.
        </p>
      </div>
      
      <AssessmentReview jobId={job.id} assessmentId={assessment.id} initialQuestions={assessment.questions} />
    </div>
  )
}
