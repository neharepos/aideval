import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import { JobForm } from '@/components/employer/job-form'

export default async function NewJobPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="max-w-4xl mx-auto py-16 px-6">
      <div className="mb-12 text-center md:text-left">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Post a <span className="text-gradient">New Job</span></h1>
        <p className="text-lg text-muted-foreground">
          Provide the job title and description. Our AI will automatically generate an assessment for candidates.
        </p>
      </div>
      
      <div className="glass rounded-[2rem] p-8 md:p-12 relative overflow-hidden border border-white/5">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="relative z-10">
          <JobForm />
        </div>
      </div>
    </div>
  )
}
