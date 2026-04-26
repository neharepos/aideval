import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import { RoleSelection } from '@/components/onboarding/role-selection'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check if already onboarded
  const { data: profile } = await supabase
    .from('profiles')
    .select('is_onboarded, role')
    .eq('id', user.id)
    .single()

  if (profile?.is_onboarded) {
    if (profile.role === 'employer') redirect('/employer/dashboard')
    if (profile.role === 'candidate') redirect('/candidate/dashboard')
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="max-w-3xl w-full space-y-8">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white">
            Welcome to AI Job Portal
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            To get started, please tell us how you will be using the platform.
          </p>
        </div>
        <RoleSelection />
      </div>
    </div>
  )
}
