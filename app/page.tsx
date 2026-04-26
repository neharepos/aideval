import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BrainCircuit, Zap, ShieldCheck, Users, Briefcase } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">


      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <div className="flex-1 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-6 animate-in fade-in slide-in-from-bottom-4">
                  <Zap size={14} />
                  <span>The Future of Hiring is AI-Driven</span>
                </div>
                <h1 className="text-5xl lg:text-7xl font-bold leading-tight tracking-tight mb-8">
                  Fast-Track Your <br />
                  <span className="text-gradient">Career Growth</span>
                </h1>
                <p className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  AIDEVAL uses advanced AI to match talent with opportunity. Skip the bias, prove your skills with automated assessments, and land your dream role in days, not months.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                  <Link 
                    href="/onboarding?role=candidate" 
                    className="w-full sm:w-auto px-8 py-4 bg-primary text-primary-foreground rounded-2xl font-bold flex items-center justify-center gap-2 hover:translate-y-[-2px] transition-all shadow-xl shadow-primary/20"
                  >
                    I'm a Candidate <ArrowRight size={18} />
                  </Link>
                  <Link 
                    href="/onboarding?role=employer" 
                    className="w-full sm:w-auto px-8 py-4 glass text-foreground rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
                  >
                    I'm an Employer
                  </Link>
                </div>
                <div className="mt-12 flex items-center justify-center lg:justify-start gap-8 grayscale opacity-50">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Users size={16} /> 50k+ Users
                  </div>
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Briefcase size={16} /> 2k+ Companies
                  </div>
                </div>
              </div>
              
              <div className="flex-1 relative">
                <div className="relative w-full aspect-square max-w-[500px] mx-auto">
                  {/* Decorative Elements */}
                  <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl animate-pulse" />
                  <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-secondary/20 rounded-full blur-3xl animate-pulse delay-700" />
                  
                  {/* Hero Image Container */}
                  <div className="relative z-10 w-full h-full rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-700">
                    <Image
                      src="/hero.png"
                      alt="AIDEVAL Futuristic UI"
                      fill
                      sizes="(max-width: 768px) 100vw, 500px"
                      className="object-cover"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                  </div>
                  
                  {/* Floating Elements */}
                  <div className="absolute -right-8 top-1/4 glass p-4 rounded-2xl shadow-2xl animate-bounce delay-500 z-20">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green/20 flex items-center justify-center">
                        <ShieldCheck className="text-green w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold">Skills Verified</p>
                        <p className="text-[10px] text-muted-foreground">AI Assessment Passed</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-32 bg-background/50">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-20">
              <h2 className="text-3xl lg:text-5xl font-bold mb-4 tracking-tight">Built for the <span className="text-gradient">Fast-Moving</span> World</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Traditional hiring is broken. We rebuilt it from the ground up with AI to be faster, fairer, and more effective.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <BrainCircuit className="w-8 h-8 text-primary" />,
                  title: "AI-Driven Assessments",
                  desc: "Don't just show your resume. Prove your skills with dynamic, AI-generated tests tailored to each role."
                },
                {
                  icon: <Zap className="w-8 h-8 text-secondary" />,
                  title: "Instant Matching",
                  desc: "Our algorithms analyze thousands of data points to find the perfect match for your skills and culture."
                },
                {
                  icon: <ShieldCheck className="w-8 h-8 text-accent" />,
                  title: "Bias-Free Hiring",
                  desc: "AIDEVAL focuses on what matters: your ability. We strip away bias to ensure equal opportunity for everyone."
                }
              ].map((feature, i) => (
                <div key={i} className="glass-card p-8 rounded-3xl group">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="glass p-12 rounded-[3rem] border border-white/5 flex flex-wrap justify-around gap-12 text-center">
              <div>
                <p className="text-4xl font-bold mb-2">95%</p>
                <p className="text-muted-foreground text-sm font-medium">Faster Hiring</p>
              </div>
              <div>
                <p className="text-4xl font-bold mb-2">12k+</p>
                <p className="text-muted-foreground text-sm font-medium">Jobs Posted</p>
              </div>
              <div>
                <p className="text-4xl font-bold mb-2">4.9/5</p>
                <p className="text-muted-foreground text-sm font-medium">Candidate Rating</p>
              </div>
              <div>
                <p className="text-4xl font-bold mb-2">0%</p>
                <p className="text-muted-foreground text-sm font-medium">Bias in Screening</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 overflow-hidden relative">
          <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
            <h2 className="text-4xl lg:text-6xl font-bold mb-8 tracking-tight">Ready to join the <br /> <span className="text-gradient">Future of Work?</span></h2>
            <p className="text-xl text-muted-foreground mb-12">Whether you're looking to hire the best or land your next big break, AIDEVAL is here to accelerate your journey.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link 
                href="/onboarding" 
                className="px-12 py-4 bg-primary text-primary-foreground rounded-2xl font-bold text-lg hover:scale-105 transition-all shadow-xl shadow-primary/30"
              >
                Get Started Now
              </Link>
              <Link 
                href="/jobs" 
                className="px-12 py-4 glass text-foreground rounded-2xl font-bold text-lg hover:bg-white/10 transition-all"
              >
                Browse Jobs
              </Link>
            </div>
          </div>
          
          {/* Decorative background for CTA */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[500px] bg-primary/5 blur-[120px] rounded-full" />
        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 glass">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2">
            <BrainCircuit className="text-primary w-6 h-6" />
            <span className="text-xl font-bold tracking-tighter">AIDEVAL</span>
          </div>
          <p className="text-muted-foreground text-sm">
            © 2026 AIDEVAL. Built for Gen Z, powered by AI.
          </p>
          <div className="flex gap-6 text-sm font-medium text-muted-foreground">
            <Link href="#" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-primary transition-colors">Terms</Link>
            <Link href="#" className="hover:text-primary transition-colors">Twitter</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

