'use server'

import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/lib/server'
import { revalidatePath } from 'next/cache'

export async function extractAndSaveSkills(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const fullName = formData.get('full_name') as string
  const experience = formData.get('experience') as string
  const projects = formData.get('projects') as string

  if (!fullName) {
    return { error: 'Full name is required' }
  }

  let extractedSkills: string[] = []

  // Initialize Gemini API
  if (process.env.GEMINI_API_KEY) {
    try {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
      const model = genAI.getGenerativeModel({
        model: 'gemini-flash-lite-latest'
      })

      const prompt = `
        You are an expert technical recruiter and resume parser.
        I will provide a candidate's experience and projects.
        Extract a comprehensive list of technical and soft skills.
        Return ONLY a raw JSON array of strings.
        
        Experience:
        ${experience || 'None provided'}
        
        Projects:
        ${projects || 'None provided'}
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

      extractedSkills = JSON.parse(text)
      if (!Array.isArray(extractedSkills)) extractedSkills = []

    } catch (err) {
      console.error("Gemini Skill Extraction Error:", err)
    }
  }

  // Save to database
  const { error } = await supabase
    .from('candidate_profiles')
    .insert({
      id: user.id,
      full_name: fullName,
      experience: experience || '',
      projects: projects || '',
      extracted_skills: extractedSkills,
    })

  if (error) {
    console.error("DB Insert Error:", error)
    return { error: 'Failed to save profile' }
  }

  revalidatePath('/candidate/dashboard')
  return { success: true }
}
