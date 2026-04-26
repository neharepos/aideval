import { createClient } from '@/lib/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import { CheckCircle2, XCircle, Clock, ArrowRight, Home, Sparkles } from 'lucide-react'

export default async function TestResultPage({
  params
}: {
  params: { applicationId: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const resolvedParams = await params
  const applicationId = resolvedParams.applicationId

  const { data: application } = await supabase
    .from('applications')
    .select('*, job:job_id(title)')
    .eq('id', applicationId)
    .eq('candidate_id', user.id)
    .single()

  if (!application) {
    redirect('/candidate/dashboard')
  }

  const isFinished = application.status === 'passed' || application.status === 'failed'
  const isPassed = application.status === 'passed'
  const score = application.score || 0

  return (
    <div className="min-h-screen bg-[#1e1e2e] text-[#cdd6f4] selection:bg-[#f5c2e7] selection:text-[#11111b] flex flex-col items-center justify-center p-6 sm:p-12">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#cba6f7] opacity-10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#89b4fa] opacity-10 blur-[120px] rounded-full"></div>
      </div>

      <div className="max-w-3xl w-full bg-[#181825]/80 backdrop-blur-xl border border-[#313244] rounded-3xl shadow-2xl overflow-hidden relative z-10">
        {isFinished ? (
          <>
            <div className={`h-2 ${isPassed ? 'bg-[#a6e3a1]' : 'bg-[#f38ba8]'}`}></div>
            <div className="p-8 sm:p-12 text-center">
              <div className="flex flex-col items-center mb-8">
                <div className={`mx-auto flex items-center justify-center h-24 w-24 rounded-2xl mb-4 transform rotate-3 transition-transform hover:rotate-0 duration-300 ${isPassed ? 'bg-[#a6e3a1]/10 text-[#a6e3a1] border border-[#a6e3a1]/20' : 'bg-[#f38ba8]/10 text-[#f38ba8] border border-[#f38ba8]/20'}`}>
                  {isPassed ? (
                    <CheckCircle2 className="h-12 w-12" />
                  ) : (
                    <XCircle className="h-12 w-12" />
                  )}
                </div>
                {score > 0 && (
                  <div className="bg-[#313244] px-4 py-1 rounded-full text-sm font-bold text-[#cba6f7] border border-[#45475a]">
                    Score: {score}%
                  </div>
                )}
              </div>
              
              <h1 className="text-4xl font-black text-white mb-4 tracking-tight">
                {isPassed ? 'Assessment Passed!' : 'Assessment Completed'}
              </h1>
              <p className="text-xl text-[#bac2de] mb-10 max-w-lg mx-auto leading-relaxed">
                You've completed the evaluation for <span className="text-[#cba6f7] font-semibold">{application.job?.title}</span>.
              </p>
              
              <div className="bg-[#11111b]/50 rounded-2xl p-8 mb-10 text-left border border-[#313244] group hover:border-[#45475a] transition-colors">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-[#fab387]/10 rounded-lg text-[#fab387]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white uppercase tracking-widest">
                    AI Performance Feedback
                  </h3>
                </div>
                
                <div className="prose prose-invert prose-p:text-[#bac2de] prose-headings:text-white prose-strong:text-[#cba6f7] prose-li:text-[#bac2de] max-w-none">
                  <ReactMarkdown>
                    {application.ai_feedback || "The AI is still compiling your personalized feedback report. Please check back in a moment."}
                  </ReactMarkdown>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link 
                  href="/candidate/dashboard" 
                  className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-[#cba6f7] hover:bg-[#b4befe] text-[#11111b] font-bold rounded-xl transition-all duration-300 shadow-lg shadow-[#cba6f7]/20 group"
                >
                  <Home className="mr-2 h-5 w-5" />
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="p-12 text-center">
            <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-2xl bg-[#f9e2af]/10 text-[#f9e2af] border border-[#f9e2af]/20 mb-8 animate-bounce">
              <Clock className="h-12 w-12" />
            </div>
            <h1 className="text-3xl font-black text-white mb-4">Generating Insights...</h1>
            <p className="text-[#bac2de] mb-10 max-w-md mx-auto leading-relaxed">
              Our AI is currently analyzing your responses and crafting a detailed feedback report. This usually takes less than a minute.
            </p>
            <div className="w-full bg-[#313244] h-2 rounded-full overflow-hidden mb-12">
              <div className="bg-[#f9e2af] h-full w-1/2 animate-[shimmer_2s_infinite] origin-left"></div>
            </div>
            <Link 
              href="/candidate/dashboard" 
              className="inline-flex items-center justify-center px-8 py-4 bg-[#313244] hover:bg-[#45475a] text-white font-bold rounded-xl transition-all duration-300"
            >
              Wait in Dashboard
            </Link>
          </div>
        )}
      </div>
      
      {/* Footer info */}
      <p className="mt-8 text-[#585b70] text-sm font-medium">
        Powered by AIDEVAL • Precision Assessment Engine
      </p>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}} />
    </div>
  )
}
