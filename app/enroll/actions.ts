"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import connectDB from "@/lib/mongodb"
import Course from "@/models/Course"
import Subject from "@/models/Subject"
import { createClient } from "@/lib/supabase/server"

export async function enrollInCourse(courseId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  // 1. Fetch the course
  const course = await Course.findById(courseId)
  if (!course) {
    throw new Error("Course not found")
  }

  // 2. Check if already enrolled
  const existingEnrollment = await Subject.findOne({ 
    userId: user.id, 
    name: course.title 
  })

  if (existingEnrollment) {
    // Already enrolled, just go there
    redirect("/subjects")
  }

  // 3. Create the new Subject for the user
  // We map the Course fields to the Subject fields
  await Subject.create({
    userId: user.id,
    name: course.title,
    color: course.color, // Using the same color
    // We need to generate matching light/text colors or use defaults. 
    // For simplicity, I'm generating a default set based on the main color or just hardcoding defaults for now
    // In a real app, you might want to store all color variants in the Course model too.
    lightColor: course.color.replace('500', '50'), 
    textColor: course.color.replace('bg-', 'text-').replace('500', '600'),
    
    chapters: course.totalChapters,
    completedChapters: 0,
    progress: 0,
    topics: course.topics,
  })

  revalidatePath("/enroll")
  revalidatePath("/subjects")
  redirect("/subjects")
}

export async function unenrollFromCourse(courseId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  // 1. Fetch the course to get the name
  const course = await Course.findById(courseId)
  if (!course) {
    throw new Error("Course not found")
  }

  // 2. Delete the subject
  await Subject.findOneAndDelete({ 
    userId: user.id, 
    name: course.title 
  })

  revalidatePath("/enroll")
  revalidatePath("/subjects")
  redirect("/enroll")
}
