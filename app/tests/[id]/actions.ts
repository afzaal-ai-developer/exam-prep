"use server"

import connectDB from "@/lib/mongodb"
import TestResult from "@/models/TestResult"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function submitTestResult(data: {
  testId: string
  score: number
  totalQuestions: number
  correctAnswers: number
  answers: {
    questionId: string
    selectedOption: number
    isCorrect: boolean
  }[]
}) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      throw new Error("Unauthorized")
    }

    await connectDB()
    const result = await TestResult.create({
      userId: user.id,
      testId: data.testId,
      score: data.score,
      totalQuestions: data.totalQuestions,
      correctAnswers: data.correctAnswers,
      answers: data.answers,
    })

    revalidatePath("/tests")
    return { success: true, id: result._id.toString() }
  } catch (error: any) {
    console.error("Error submitting test:", error)
    return { success: false, error: error.message }
  }
}