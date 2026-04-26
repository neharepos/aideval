'use server'

import { createClient } from '@/lib/server'
import { revalidatePath } from 'next/cache'

export async function publishJob(jobId: string, assessmentId: string, questions: any[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Verify ownership
  const { data: job } = await supabase
    .from('jobs')
    .select('id')
    .eq('id', jobId)
    .eq('employer_id', user.id)
    .single()

  if (!job) {
    return { error: 'Job not found or unauthorized' }
  }

  // Update questions
  const { error: assessmentError } = await supabase
    .from('assessments')
    .update({ questions })
    .eq('id', assessmentId)

  if (assessmentError) {
    return { error: 'Failed to update assessment' }
  }

  // Publish job
  const { error: jobError } = await supabase
    .from('jobs')
    .update({ status: 'open' })
    .eq('id', jobId)

  if (jobError) {
    return { error: 'Failed to publish job' }
  }

  revalidatePath('/employer/dashboard')
  return { success: true }
}
