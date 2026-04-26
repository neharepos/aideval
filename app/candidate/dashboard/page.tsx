import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import { CandidateProfileForm } from '@/components/candidate/profile-form'
import Link from 'next/link'

export default async function CandidateDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check if candidate profile exists
  const { data: candidateProfile } = await supabase
    .from('candidate_profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!candidateProfile) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Complete Your Profile</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Provide your experience and projects. Our AI will automatically extract your skills to match you with the best jobs.
        </p>
        <CandidateProfileForm />
      </div>
    )
  }

  // Get applications
  const { data: applications } = await supabase
    .from('applications')
    .select('*, job:job_id(title, employer:employer_id(company_name))')
    .eq('candidate_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-7xl mx-auto py-16 px-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Candidate <span className="text-gradient">Dashboard</span></h1>
        <Link href="/jobs" className="px-6 py-3 rounded-full text-sm font-bold bg-primary text-primary-foreground hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20">
          Find Jobs
        </Link>
      </div>
      
      <div className="glass rounded-[2rem] overflow-hidden mb-10 border border-white/5 relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="px-8 py-6 border-b border-white/5 relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">P</span>
              Your Profile
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">Personal details and AI-extracted skills.</p>
          </div>
        </div>
        <div className="relative z-10">
          <dl className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/5">
            <div className="px-8 py-8 md:col-span-1">
              <dt className="text-sm font-medium text-muted-foreground mb-2">Full name</dt>
              <dd className="text-lg font-bold">{candidateProfile.full_name}</dd>
            </div>
            <div className="px-8 py-8 md:col-span-2 glass-card m-4 md:m-0 md:rounded-none bg-black/20">
              <dt className="text-sm font-medium text-muted-foreground mb-4">AI Extracted Skills</dt>
              <dd className="flex flex-wrap gap-2">
                {candidateProfile.extracted_skills?.map((skill: string, index: number) => (
                  <span key={index} className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground transition-colors cursor-default">
                    {skill}
                  </span>
                )) || <span className="text-sm text-muted-foreground italic">No skills extracted yet</span>}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="glass rounded-[2rem] overflow-hidden border border-white/5 relative">
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="px-8 py-6 border-b border-white/5 relative z-10">
          <h3 className="text-xl font-bold flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center text-secondary text-sm font-bold">A</span>
            Your Applications
          </h3>
        </div>
        <div className="relative z-10">
          {(!applications || applications.length === 0) ? (
            <div className="px-8 py-16 text-center">
              <p className="text-lg text-muted-foreground mb-4">You haven't applied to any jobs yet.</p>
              <Link href="/jobs" className="text-primary font-bold hover:underline">Browse open positions &rarr;</Link>
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {applications.map((app) => (
                <li key={app.id} className="px-8 py-6 hover:bg-white/5 transition-colors group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex flex-col">
                      <p className="text-lg font-bold group-hover:text-primary transition-colors">{app.job?.title}</p>
                      <p className="text-sm text-muted-foreground">{app.job?.employer?.company_name}</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className={`px-3 py-1 inline-flex text-xs font-bold rounded-full border
                        ${app.status === 'passed' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                          app.status === 'failed' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                          'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}
                      >
                        {app.status.toUpperCase()}
                      </span>
                      {app.status === 'pending' || app.status === 'taking_test' ? (
                        <Link href={`/candidate/test/${app.id}/intro`} className="text-sm font-bold text-primary hover:text-primary-foreground hover:bg-primary px-4 py-2 rounded-lg transition-all border border-primary/20">
                          Take Test
                        </Link>
                      ) : (
                        <Link href={`/candidate/test/${app.id}/result`} className="text-sm font-bold text-secondary hover:text-secondary-foreground hover:bg-secondary px-4 py-2 rounded-lg transition-all border border-secondary/20">
                          View Result
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
