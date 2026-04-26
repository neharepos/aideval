import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import { TestInterface } from '@/components/candidate/test-interface'

export default async function TestPage({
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

  const { data: application, error: appError } = await supabase
    .from('applications')
    .select('*, job:job_id(title, assessments(*))')
    .eq('id', applicationId)
    .eq('candidate_id', user.id)
    .single()

  if (appError) {
    console.error("Error fetching application:", appError)
    redirect('/candidate/dashboard')
  }

  if (!application) {
    console.error("No application found for ID:", applicationId)
    redirect('/candidate/dashboard')
  }

  console.log("DEBUG: Application Data:", JSON.stringify(application, null, 2))

  if (application.status === 'passed' || application.status === 'failed') {
    redirect('/candidate/dashboard')
  }

  const rawAssessment = application.job?.assessments
  const assessment = Array.isArray(rawAssessment) ? rawAssessment[0] : rawAssessment

  if (!assessment || !assessment.questions) {
    console.error("Assessment not found for application:", application)
    return (
      <div className="p-10 text-center">
        <h1 className="text-xl font-bold mb-2">Error loading assessment</h1>
        <p className="text-gray-400">We couldn't retrieve the assessment questions. Please contact the employer or try again later.</p>
      </div>
    )
  }

  // Shuffle questions randomly
  const questions = [...assessment.questions].sort(() => Math.random() - 0.5)

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <TestInterface 
        applicationId={applicationId} 
        jobTitle={application.job.title}
        questions={questions} 
      />
    </div>
  )
}
