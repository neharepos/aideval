import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { JobControls } from '@/components/employer/job-controls'

export default async function JobDetailsPage({
  params,
  searchParams
}: {
  params: { id: string }
  searchParams: { status?: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const resolvedParams = await params
  const resolvedSearchParams = await searchParams
  const jobId = resolvedParams.id
  const statusFilter = resolvedSearchParams.status

  let query = supabase
    .from('jobs')
    .select('*, applications(*, candidate:candidate_id(*))')
    .eq('id', jobId)
    .single()

  const { data: job } = await query

  if (!job || job.employer_id !== user.id) {
    redirect('/employer/dashboard')
  }

  // Filter applications in memory or via query (memory is easier since we already fetched them in the join)
  const applications = statusFilter 
    ? job.applications?.filter((app: any) => app.status === statusFilter)
    : job.applications

  return (
    <div className="max-w-7xl mx-auto py-16 px-6">
      <Link href="/employer/dashboard" className="text-sm text-secondary hover:text-primary mb-8 inline-flex items-center gap-2 transition-colors">
        &larr; Back to Dashboard
      </Link>

      <div className="glass rounded-[2rem] overflow-hidden mb-12 border border-white/5 relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="p-8 md:p-12 border-b border-white/5 flex flex-col md:flex-row justify-between items-start gap-6 relative z-10">
          <div>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">{job.title}</h1>
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border
                ${job.status === 'open' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                  job.status === 'closed' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 
                  'bg-white/5 text-muted-foreground border-white/10'
                }`}>
                {job.status}
              </span>
              <span className="text-sm text-muted-foreground">{new Date(job.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="flex-shrink-0">
            <JobControls jobId={job.id} currentStatus={job.status} />
          </div>
        </div>
        <div className="p-8 md:p-12 relative z-10">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">JD</span>
            Job Description
          </h3>
          <p className="text-muted-foreground whitespace-pre-wrap font-mono text-sm glass-card p-6 rounded-2xl border border-white/5">
            {job.description}
          </p>
        </div>
      </div>

      <div className="glass rounded-[2rem] overflow-hidden border border-white/5 relative">
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="p-8 md:p-12 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative z-10">
          <div>
            <h3 className="text-2xl font-bold flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center text-secondary text-sm font-bold">A</span>
              Applicants
            </h3>
            <p className="text-sm text-muted-foreground mt-2">Filtering by: <span className="font-bold text-primary uppercase">{statusFilter || 'All'}</span></p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'All', value: '' },
              { label: 'Passed', value: 'passed' },
              { label: 'Failed', value: 'failed' },
              { label: 'Pending', value: 'pending' },
            ].map((f) => (
              <Link
                key={f.label}
                href={`/employer/jobs/${job.id}${f.value ? `?status=${f.value}` : ''}`}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${
                  (statusFilter || '') === f.value
                    ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                    : 'bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10'
                }`}
              >
                {f.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="relative z-10">
          {(!applications || applications.length === 0) ? (
            <div className="p-16 text-center">
              <p className="text-lg text-muted-foreground">No applicants found for this filter.</p>
            </div>
          ) : (
            <ul className="divide-y divide-white/5">
              {applications.map((app: any) => (
                <li key={app.id} className="p-8 hover:bg-white/5 transition-colors group">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex-grow">
                      <div className="flex items-center gap-4 mb-3">
                        <p className="text-xl font-bold group-hover:text-primary transition-colors">{app.candidate?.full_name}</p>
                        <span className={`px-3 py-1 inline-flex text-xs font-bold rounded-full border
                          ${app.status === 'passed' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                            app.status === 'failed' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                            'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}
                        >
                          {app.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {app.candidate?.extracted_skills?.map((s: string, i: number) => (
                          <span key={i} className="text-xs bg-secondary/10 text-secondary px-3 py-1 rounded-lg border border-secondary/20 font-bold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <Link 
                        href={`/employer/applications/${app.id}`}
                        className="inline-flex items-center px-6 py-3 border border-primary/20 text-sm font-bold rounded-xl text-primary hover:bg-primary hover:text-primary-foreground transition-all hover:scale-105 active:scale-95"
                      >
                        View Test Results
                      </Link>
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
