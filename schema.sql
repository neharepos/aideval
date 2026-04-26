-- Enable pgcrypto for UUID generation if not exists
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enums
CREATE TYPE user_role AS ENUM ('employer', 'candidate');
CREATE TYPE job_status AS ENUM ('draft', 'open', 'closed');
CREATE TYPE application_status AS ENUM ('pending', 'taking_test', 'passed', 'failed');

-- Profiles (Public, but extends Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role user_role,
  is_onboarded BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Employer Profiles
CREATE TABLE IF NOT EXISTS public.employer_profiles (
  id UUID REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
  company_name TEXT NOT NULL,
  location TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.employer_profiles ENABLE ROW LEVEL SECURITY;

-- Candidate Profiles
CREATE TABLE IF NOT EXISTS public.candidate_profiles (
  id UUID REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  experience TEXT,
  projects TEXT,
  extracted_skills JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;

-- Jobs
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employer_id UUID REFERENCES public.employer_profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status job_status DEFAULT 'draft' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Assessments (Test Questions)
CREATE TABLE IF NOT EXISTS public.assessments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE NOT NULL UNIQUE,
  questions JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;

-- Applications (Candidate to Job relationship)
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE NOT NULL,
  candidate_id UUID REFERENCES public.candidate_profiles(id) ON DELETE CASCADE NOT NULL,
  status application_status DEFAULT 'pending' NOT NULL,
  ai_feedback TEXT,
  score INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(job_id, candidate_id)
);
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Test Attempts (Answers given by candidate)
CREATE TABLE IF NOT EXISTS public.test_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE NOT NULL UNIQUE,
  answers JSONB NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.test_attempts ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Profiles: Users can read and update their own profile
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
-- Insert into profiles triggered usually via trigger, or user can insert their own if not existing
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Employer Profiles: Public can read, only owner can modify
CREATE POLICY "Anyone can view employer profiles" ON public.employer_profiles FOR SELECT USING (true);
CREATE POLICY "Employers can update own profile" ON public.employer_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Employers can insert own profile" ON public.employer_profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Candidate Profiles: Employers and the candidate can read, only candidate can modify
CREATE POLICY "Candidates can view own profile" ON public.candidate_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Employers can view candidate profiles" ON public.candidate_profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'employer')
);
CREATE POLICY "Candidates can update own profile" ON public.candidate_profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Candidates can insert own profile" ON public.candidate_profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Jobs: Public can view open jobs, employers can view all their jobs and modify them
CREATE POLICY "Anyone can view open jobs" ON public.jobs FOR SELECT USING (status = 'open');
CREATE POLICY "Employers can manage own jobs" ON public.jobs FOR ALL USING (
  employer_id = auth.uid()
);

-- Assessments: Employers can manage their own, candidates can view if they are applying (this might need finer control, maybe candidates only get questions via API so answers aren't leaked. For now, let's keep it simple or restrict to employers and a specific function)
CREATE POLICY "Employers can manage own assessments" ON public.assessments FOR ALL USING (
  EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = assessments.job_id AND jobs.employer_id = auth.uid())
);
CREATE POLICY "Candidates can read assessment for applied jobs" ON public.assessments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.applications WHERE applications.job_id = assessments.job_id AND applications.candidate_id = auth.uid())
);

-- Applications: Employers can view applications for their jobs, candidates can view and create their own
CREATE POLICY "Employers can view applications for own jobs" ON public.applications FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = applications.job_id AND jobs.employer_id = auth.uid())
);
CREATE POLICY "Employers can update applications for own jobs" ON public.applications FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = applications.job_id AND jobs.employer_id = auth.uid())
);
CREATE POLICY "Candidates can manage own applications" ON public.applications FOR ALL USING (
  candidate_id = auth.uid()
);

-- Test Attempts: Candidates can insert own attempt, employers can view
CREATE POLICY "Candidates can insert own test attempt" ON public.test_attempts FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.applications WHERE applications.id = test_attempts.application_id AND applications.candidate_id = auth.uid())
);
CREATE POLICY "Candidates can view own test attempt" ON public.test_attempts FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.applications WHERE applications.id = test_attempts.application_id AND applications.candidate_id = auth.uid())
);
CREATE POLICY "Employers can view test attempts for own jobs" ON public.test_attempts FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.applications 
    JOIN public.jobs ON public.jobs.id = public.applications.job_id
    WHERE applications.id = test_attempts.application_id AND jobs.employer_id = auth.uid()
  )
);

-- Trigger to create profile row on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (new.id);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

