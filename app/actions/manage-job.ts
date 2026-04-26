'use server'

import { createClient } from '@/lib/server'
import { revalidatePath } from 'next/cache'

export async function deleteJob(jobId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('jobs')
    .delete()
    .eq('id', jobId)
    .eq('employer_id', user.id)

  if (error) return { error: 'Failed to delete job' }

  revalidatePath('/employer/dashboard')
  return { success: true }
}

export async function updateJobStatus(jobId: string, status: 'open' | 'closed') {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('jobs')
    .update({ status })
    .eq('id', jobId)
    .eq('employer_id', user.id)

  if (error) return { error: 'Failed to update job status' }

  revalidatePath('/employer/dashboard')
  return { success: true }
}
