-- Create students profile table
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  student_class TEXT NOT NULL CHECK (student_class IN ('9th', '10th')),
  roll_number TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Enable Row Level Security
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Students can view their own data"
  ON public.students FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Students can insert their own data"
  ON public.students FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Students can update their own data"
  ON public.students FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Students can delete their own data"
  ON public.students FOR DELETE
  USING (auth.uid() = id);

-- Create index for faster lookups
CREATE INDEX students_email_idx ON public.students(email);
CREATE INDEX students_roll_number_idx ON public.students(roll_number);
