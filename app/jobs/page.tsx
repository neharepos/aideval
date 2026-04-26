import { createClient } from '@/lib/server'
import Link from 'next/link'

export default async function JobsPage() {
  const supabase = await createClient()

  const { data: jobs } = await supabase
    .from('jobs')
    .select('*, employer:employer_id(company_name, location)')
    .eq('status', 'open')
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-7xl mx-auto py-16 px-6">
      <div className="mb-12 text-center md:text-left">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Open <span className="text-gradient">Positions</span></h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Find your next opportunity and take the AI assessment to stand out from the crowd.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {jobs?.map((job) => (
          <div key={job.id} className="glass-card rounded-3xl p-8 flex flex-col group hover:-translate-y-1 transition-all duration-300">
            <h3 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{job.title}</h3>
            <p className="text-sm font-medium text-secondary mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              {job.employer?.company_name} &bull; {job.employer?.location}
            </p>
            <p className="text-muted-foreground line-clamp-3 mb-8 flex-grow leading-relaxed">
              {job.description}
            </p>
            <Link 
              href={`/jobs/${job.id}`}
              className="mt-auto block w-full text-center px-6 py-3 rounded-2xl font-bold bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              View Details & Apply
            </Link>
          </div>
        ))}

        {(!jobs || jobs.length === 0) && (
          <div className="col-span-full text-center py-20 glass rounded-3xl">
            <p className="text-lg text-muted-foreground">No open jobs found at the moment. Please check back later!</p>
          </div>
        )}
      </div>
    </div>
  )
}
