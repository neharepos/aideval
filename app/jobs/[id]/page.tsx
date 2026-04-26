import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import { ApplyButton } from '@/components/candidate/apply-button'
import Link from 'next/link'

export default async function JobDetailPage({
  params
}: {
  params: { id: string }
}) {
  const supabase = await createClient()

  // Await params to avoid Next.js sync params warning in App Router
  const resolvedParams = await params
  const jobId = resolvedParams.id

  const { data: job } = await supabase
    .from('jobs')
    .select('*, employer:employer_id(company_name, location, description)')
    .eq('id', jobId)
    .single()

  if (!job || job.status !== 'open') {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Job Not Found</h1>
        <p className="text-gray-500 mb-8">This job may have been closed or removed.</p>
        <Link href="/jobs" className="text-indigo-600 hover:text-indigo-800">
          &larr; Back to jobs
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto py-16 px-6">
      <Link href="/jobs" className="text-sm text-secondary hover:text-primary mb-8 inline-flex items-center gap-2 transition-colors">
        &larr; Back to all jobs
      </Link>
      
      <div className="glass rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl relative">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="p-10 md:p-16 border-b border-white/5 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-xs font-bold mb-6">
            Active Listing
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">{job.title}</h1>
          <p className="text-xl font-medium text-muted-foreground flex items-center gap-3">
            <span className="text-primary">{job.employer?.company_name}</span> &bull; {job.employer?.location}
          </p>
        </div>
        
        <div className="p-10 md:p-16 relative z-10">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">JD</span>
            Job Description
          </h2>
          <div className="prose prose-invert max-w-none text-muted-foreground whitespace-pre-wrap mb-16 leading-relaxed text-lg">
            {job.description}
          </div>
          
          <div className="glass-card rounded-3xl p-10 mb-12 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary to-secondary" />
            <h3 className="text-xl font-bold mb-4">About {job.employer?.company_name}</h3>
            <p className="text-muted-foreground leading-relaxed text-lg">{job.employer?.description}</p>
          </div>
          
          <div className="border-t border-white/5 pt-12 flex justify-end">
            <ApplyButton jobId={job.id} />
          </div>
        </div>
      </div>
    </div>
  )
}
