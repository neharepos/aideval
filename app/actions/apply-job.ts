'use server'

import { createClient } from '@/lib/server'

export async function applyForJob(jobId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Check if candidate profile exists
  const { data: profile } = await supabase
    .from('candidate_profiles')
    .select('id')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return { error: 'Please complete your candidate profile first', redirect: '/candidate/dashboard' }
  }

  // Create application
  const { data: application, error: applicationError } = await supabase
    .from('applications')
    .insert({
      job_id: jobId,
      candidate_id: user.id,
      status: 'pending' // They haven't started the test yet
    })
    .select('id')
    .single()

  // If application already exists (unique constraint error)
  if (applicationError) {
    if (applicationError.code === '23505') { // unique violation
      // Find existing application to redirect
      const { data: existingApp } = await supabase
        .from('applications')
        .select('id, status')
        .eq('job_id', jobId)
        .eq('candidate_id', user.id)
        .single()
      
      if (existingApp) {
        if (existingApp.status === 'passed' || existingApp.status === 'failed') {
          return { error: 'You have already taken the test for this job.' }
        }
        return { success: true, applicationId: existingApp.id }
      }
    }
    return { error: 'Failed to create application' }
  }

  return { success: true, applicationId: application.id }
}
