import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Public paths that do not require authentication
  if (
    pathname.startsWith('/login') ||
    pathname.startsWith('/auth') ||
    pathname === '/' ||
    pathname.startsWith('/_next') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // If no user, redirect to login
  if (!user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // At this point the user is authenticated. Let's get their profile.
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_onboarded')
    .eq('id', user.id)
    .single()

  if (pathname.startsWith('/onboarding')) {
    if (profile?.is_onboarded) {
      const url = request.nextUrl.clone()
      url.pathname = profile.role === 'employer' ? '/employer/dashboard' : '/candidate/dashboard'
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  if (!profile?.is_onboarded) {
    const url = request.nextUrl.clone()
    url.pathname = '/onboarding'
    return NextResponse.redirect(url)
  }

  // RBAC
  if (pathname.startsWith('/employer') && profile.role !== 'employer') {
    const url = request.nextUrl.clone()
    url.pathname = '/candidate/dashboard'
    return NextResponse.redirect(url)
  }

  if (pathname.startsWith('/candidate') && profile.role !== 'candidate') {
    const url = request.nextUrl.clone()
    url.pathname = '/employer/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
