import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import { LoginButton } from '@/components/auth/login-button'
import { BrainCircuit } from 'lucide-react'

export default async function LoginPage() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (session) {
    redirect('/')
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md glass p-10 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />
        
        <div className="relative z-10 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <BrainCircuit className="text-primary-foreground w-10 h-10" />
            </div>
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Welcome to <span className="text-gradient">AIDEVAL</span>
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            The next generation of hiring. <br />
            Sign in to start your journey.
          </p>
        </div>
        
        <div className="mt-10 space-y-6 relative z-10">
          <LoginButton />
        </div>
        
        <div className="mt-10 text-center relative z-10">
          <p className="text-xs text-muted-foreground">
            By signing in, you agree to our <br />
            <span className="text-primary hover:underline cursor-pointer">Terms of Service</span> and <span className="text-primary hover:underline cursor-pointer">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  )
}

