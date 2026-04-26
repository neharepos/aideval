import Link from "next/link";
import { BrainCircuit } from "lucide-react";
import { createClient } from "@/lib/server";

export async function Navbar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // We check the role from profiles (simple approach: check employer first, else candidate)
  // Actually, let's keep it simple: if logged in, just go to /dashboard (which redirects to role-based in middleware or we can just send them to /onboarding which handles roles)
  // Let's create a dynamic dashboard link based on user role or simply check profiles.
  
  let dashboardLink = "/onboarding";
  if (user) {
    const { data: emp } = await supabase.from("employer_profiles").select("id").eq("id", user.id).single();
    if (emp) dashboardLink = "/employer/dashboard";
    else {
      const { data: cand } = await supabase.from("candidate_profiles").select("id").eq("id", user.id).single();
      if (cand) dashboardLink = "/candidate/dashboard";
    }
  }

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/5 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <BrainCircuit className="text-primary-foreground w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tighter text-foreground">AIDEVAL</span>
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <Link href="/#features" className="hover:text-primary transition-colors">Features</Link>
          <Link href="/jobs" className="hover:text-primary transition-colors">Find Jobs</Link>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link href={dashboardLink} className="px-5 py-2 text-sm font-medium hover:text-primary transition-colors">
                Dashboard
              </Link>
              <form action="/auth/signout" method="post">
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-secondary text-secondary-foreground rounded-full text-sm font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-secondary/20"
                >
                  Sign Out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="px-5 py-2 text-sm font-medium hover:text-primary transition-colors">
                Login
              </Link>
              <Link 
                href="/onboarding" 
                className="px-6 py-2.5 bg-primary text-primary-foreground rounded-full text-sm font-bold hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
