import { NextResponse } from 'next/server'
import { createClient } from '@/lib/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error) {
      // Check if user is onboarded
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_onboarded, role')
          .eq('id', user.id)
          .single()

        if (!profile?.is_onboarded) {
          return NextResponse.redirect(`${origin}/onboarding`)
        }

        if (profile?.role === 'employer') {
          return NextResponse.redirect(`${origin}/employer/dashboard`)
        } else if (profile?.role === 'candidate') {
          return NextResponse.redirect(`${origin}/candidate/dashboard`)
        }
      }
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // return the user to the login page with an error message
  return NextResponse.redirect(`${origin}/login?error=true`)
}
