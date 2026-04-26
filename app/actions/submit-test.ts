'use server'

import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/lib/server'
import { revalidatePath } from 'next/cache'

export async function submitTest(
  applicationId: string,
  answers: any[],
  autoFailed: boolean = false
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  // Fetch application to ensure it belongs to the user and gets the job details
  const { data: application } = await supabase
    .from('applications')
    .select('*, job:job_id(title, assessments(questions))')
    .eq('id', applicationId)
    .eq('candidate_id', user.id)
    .single()

  if (!application) {
    return { error: 'Application not found' }
  }

  // 1. Save Test Attempt
  await supabase
    .from('test_attempts')
    .upsert({
      application_id: applicationId,
      answers: answers
    })

  // 2. Evaluate answers
  let status = 'failed'
  let feedback = 'You have failed the anti-cheat verification or exited the test prematurely.'
  let score = 0

  if (!autoFailed) {
    if (!process.env.GEMINI_API_KEY) {
      console.error("DEBUG: GEMINI_API_KEY is missing from environment variables.")
      feedback = "AI Evaluation failed: API Key is missing. Please check your .env.local file."
    } else {
      try {
        console.log("DEBUG: Starting AI Evaluation for", application.job?.title)
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
        const model = genAI.getGenerativeModel({
          model: 'gemini-flash-lite-latest'
        })

        const questions = application.job?.assessments?.[0]?.questions || []
        const evaluationPayload = answers.map(ans => {
          const q = questions.find((q: any) => q.id === ans.questionId)
          return {
            question: q?.question,
            expected_answer: q?.correct_answer,
            candidate_answer: ans.answer,
            time_taken_seconds: ans.timeTaken,
            recommended_time: q?.time_limit_seconds
          }
        })

        console.log("DEBUG: Evaluation Payload Size:", evaluationPayload.length, "questions")

        const prompt = `
          You are an expert technical evaluator for a job interview. 
          Review the candidate's performance on the following assessment for the role of "${application.job?.title}".
          
          Evaluation Criteria:
          1. Technical Correctness: How accurate are the candidate's answers compared to the expected ones?
          2. Speed & Efficiency: Did the candidate finish within the recommended time? (Check time_taken_seconds vs recommended_time).
          
          Candidate Answers Data:
          ${JSON.stringify(evaluationPayload, null, 2)}
          
          Your goal is to provide deep, actionable, and personalized feedback to the candidate.
          - If they failed, explain exactly why (e.g., specific missed concepts, poor time management, or lack of depth).
          - If they passed, highlight their strengths but still provide specific areas for growth.
          - Be professional, encouraging, but honest.
          
          Return ONLY a raw JSON object with this structure:
          {
            "passed": true | false,
            "score": 0-100,
            "feedback": "A detailed Markdown-formatted feedback. Use headings (###), bullet points, and bold text for readability. 
                         Structure the markdown as follows:
                         ### 📊 Overall Performance
                         A summary of their performance.
                         
                         ### ✅ Key Strengths
                         What they did exceptionally well.
                         
                         ### 🚀 Areas for Improvement
                         Specific technical gaps, concepts to review, or soft skills to work on.
                         
                         ### 🔍 Detailed Breakdown
                         A brief mention of specific questions they struggled with and why the answer was incomplete or incorrect."
          }
        `

        const result = await model.generateContent(prompt)
        const response = await result.response
        let text = response.text()

        console.log("DEBUG: AI Response received successfully.")

        // Clean up the response if it contains markdown code blocks
        if (text.includes('```json')) {
          text = text.split('```json')[1].split('```')[0].trim()
        } else if (text.includes('```')) {
          text = text.split('```')[1].split('```')[0].trim()
        }

        const evaluation = JSON.parse(text)

        status = evaluation.passed ? 'passed' : 'failed'
        feedback = evaluation.feedback
        score = evaluation.score || 0

      } catch (err: any) {
        console.error("AI Evaluation Error Detail:", err)
        if (err.message?.includes("API key")) {
          feedback = "AI Evaluation failed: The API key provided is invalid or expired."
        } else if (err.message?.includes("quota")) {
          feedback = "AI Evaluation failed: API quota exceeded. Please try again later."
        } else {
          feedback = "AI Evaluation failed. Error: " + (err.message || "Unknown error")
        }
      }
    }
  }

  // 3. Update application status
  const { error: updateError } = await supabase
    .from('applications')
    .update({
      status: status,
      ai_feedback: feedback,
      score: score
    })
    .eq('id', applicationId)

  if (updateError) {
    console.error("Update App Error:", updateError)
    return { error: 'Failed to update application status' }
  }

  revalidatePath('/candidate/dashboard')
  revalidatePath('/employer/dashboard')

  return { success: true }
}
