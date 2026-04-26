import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import { EmployerProfileForm } from '@/components/employer/profile-form'
import Link from 'next/link'
import { JobControls } from '@/components/employer/job-controls'

export default async function EmployerDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check if employer profile exists
  const { data: employerProfile } = await supabase
    .from('employer_profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!employerProfile) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Complete Your Employer Profile</h1>
        <EmployerProfileForm />
      </div>
    )
  }

  // Fetch Jobs and their Applications
  const { data: jobs } = await supabase
    .from('jobs')
    .select('*, applications(*, candidate:candidate_id(full_name, extracted_skills))')
    .eq('employer_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-7xl mx-auto py-16 px-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <h1 className="text-4xl font-bold tracking-tight">Employer <span className="text-gradient">Dashboard</span></h1>
        <Link href="/employer/jobs/new" className="px-6 py-3 rounded-full text-sm font-bold bg-primary text-primary-foreground hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20">
          Post New Job
        </Link>
      </div>
      
      <div className="glass rounded-[2rem] overflow-hidden mb-10 border border-white/5 relative">
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="px-8 py-6 border-b border-white/5 relative z-10">
          <h3 className="text-xl font-bold flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">C</span>
            Company Information
          </h3>
        </div>
        <div className="relative z-10 px-8 py-8">
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card rounded-2xl p-6">
              <dt className="text-sm font-medium text-muted-foreground mb-2">Company Name</dt>
              <dd className="text-xl font-bold">{employerProfile.company_name}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="glass rounded-[2rem] overflow-hidden border border-white/5 relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="px-8 py-6 border-b border-white/5 relative z-10">
          <h3 className="text-xl font-bold flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center text-secondary text-sm font-bold">J</span>
            Your Job Postings
          </h3>
        </div>
        <div className="relative z-10">
          {(!jobs || jobs.length === 0) ? (
            <div className="px-8 py-16 text-center">
              <p className="text-lg text-muted-foreground mb-4">You haven't posted any jobs yet.</p>
              <Link href="/employer/jobs/new" className="text-primary font-bold hover:underline">Create your first job posting &rarr;</Link>
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {jobs.map((job) => (
                <li key={job.id} className="p-8 hover:bg-white/5 transition-colors group">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
                    <div className="flex items-start gap-4">
                      <div>
                        <h4 className="text-2xl font-bold group-hover:text-primary transition-colors">{job.title}</h4>
                        <div className="flex flex-wrap items-center gap-3 mt-2">
                          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border
                            ${job.status === 'open' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                              job.status === 'closed' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                              'bg-white/5 text-muted-foreground border-white/10'
                            }`}>
                            {job.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <JobControls jobId={job.id} currentStatus={job.status} />
                      {job.status === 'draft' && (
                        <Link href={`/employer/jobs/${job.id}/review`} className="text-sm font-bold text-secondary hover:text-secondary-foreground hover:bg-secondary px-4 py-2 rounded-lg transition-all border border-secondary/20">
                          Resume Draft
                        </Link>
                      )}
                    </div>
                  </div>
                  
                  {job.status !== 'draft' && (
                    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between glass-card rounded-2xl p-6 gap-4 border border-white/5">
                      <p className="text-muted-foreground">
                        <span className="text-2xl font-bold text-foreground mr-2">{job.applications?.length || 0}</span> 
                        applicants so far
                      </p>
                      <Link 
                        href={`/employer/jobs/${job.id}`}
                        className="text-sm font-bold bg-white/5 hover:bg-primary hover:text-primary-foreground text-foreground px-6 py-3 rounded-xl transition-all flex items-center gap-2"
                      >
                        View Details & Applicants &rarr;
                      </Link>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
