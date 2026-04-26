'use server'

import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/lib/server'

export async function generateAssessment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const title = formData.get('title') as string
  const description = formData.get('description') as string

  if (!title || !description) {
    return { error: 'Title and description are required' }
  }

  // 1. Get employer profile ID
  const { data: employer } = await supabase
    .from('employer_profiles')
    .select('id')
    .eq('id', user.id)
    .single()

  if (!employer) {
    return { error: 'Employer profile not found' }
  }

  // 2. Generate questions via Gemini
  let generatedQuestions = []
  if (process.env.GEMINI_API_KEY) {
    try {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
      const model = genAI.getGenerativeModel({
        model: 'gemini-flash-lite-latest'
      })

      const prompt = `
        You are an expert technical interviewer and assessment creator.
        Generate a comprehensive technical assessment with exactly 5 questions based on the job title and description.
        
        Requirements:
        1. Include a mix of 'mcq', 'short_answer', 'long_answer', and 'coding' types.
        2. Questions must be challenging and relevant to the role.
        3. For 'mcq', provide exactly 4 options.
        4. For 'coding', the question should be a specific programming task.
        5. Return ONLY a raw JSON array of 5 objects.
        
        Structure:
        {
          "id": "q1",
          "type": "mcq" | "short_answer" | "long_answer" | "coding",
          "question": "text",
          "options": ["A", "B", "C", "D"], // mcq only
          "correct_answer": "text",
          "time_limit_seconds": 60
        }
        
        Job Title: ${title}
        Job Description: ${description}
      `

      const result = await model.generateContent(prompt)
      const response = await result.response
      let text = response.text()

      // Clean up response
      if (text.includes('```json')) {
        text = text.split('```json')[1].split('```')[0].trim()
      } else if (text.includes('```')) {
        text = text.split('```')[1].split('```')[0].trim()
      }

      generatedQuestions = JSON.parse(text)
      if (!Array.isArray(generatedQuestions)) generatedQuestions = []

    } catch (err) {
      console.error("Gemini Assessment Generation Error:", err)
    }
  }

  // Comprehensive fallback questions (5 questions) if API fails
  if (!generatedQuestions || generatedQuestions.length === 0) {
    generatedQuestions = [
      {
        id: "f1",
        type: "mcq",
        question: `Which of the following is a key responsibility for a ${title}?`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correct_answer: "The most relevant technical responsibility.",
        time_limit_seconds: 60
      },
      {
        id: "f2",
        type: "short_answer",
        question: `Explain your experience with the core technologies mentioned in the job description.`,
        correct_answer: "Detailed explanation of relevant tech stack.",
        time_limit_seconds: 120
      },
      {
        id: "f3",
        type: "coding",
        question: `Write a small function that demonstrates your proficiency in a language relevant to ${title}.`,
        correct_answer: "Clean, functional code with proper error handling.",
        time_limit_seconds: 300
      },
      {
        id: "f4",
        type: "long_answer",
        question: `Describe a challenging project where you had to solve a complex problem related to ${title}.`,
        correct_answer: "STAR method explanation of a relevant project.",
        time_limit_seconds: 300
      },
      {
        id: "f5",
        type: "mcq",
        question: `What is the most important factor when scaling a system designed for this role?`,
        options: ["Performance", "Maintainability", "Security", "All of the above"],
        correct_answer: "All of the above",
        time_limit_seconds: 60
      }
    ]
  }

  // 3. Create Draft Job
  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .insert({
      employer_id: employer.id,
      title,
      description,
      status: 'draft'
    })
    .select('id')
    .single()

  if (jobError || !job) {
    console.error("Job Creation Error:", jobError)
    return { error: 'Failed to create job' }
  }

  // 4. Create Draft Assessment
  const { error: assessmentError } = await supabase
    .from('assessments')
    .insert({
      job_id: job.id,
      questions: generatedQuestions
    })

  if (assessmentError) {
    console.error("Assessment Creation Error:", assessmentError)
    // Cleanup job if assessment fails
    await supabase.from('jobs').delete().eq('id', job.id)
    return { error: 'Failed to create assessment' }
  }

  return { success: true, jobId: job.id }
}
