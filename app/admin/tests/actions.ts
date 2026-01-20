"use server"

import connectDB from "@/lib/mongodb"
import Test from "@/models/Test"
import Chapter from "@/models/Chapter"
import { revalidatePath } from "next/cache"

export async function getChapters(courseId: string) {
  await connectDB()
  const chapters = await Chapter.find({ courseId }).sort({ order: 1 })
  return JSON.parse(JSON.stringify(chapters))
}

export async function submitTest(data: {
  courseId: string
  chapterId: string
  topicId?: string
  title: string
  priority: string
  mcqs: any[]
}) {
  try {
    await connectDB()
    const newTest = await Test.create({
      courseId: data.courseId,
      chapterId: data.chapterId,
      topicId: data.topicId || undefined,
      title: data.title,
      priority: data.priority,
      mcqs: data.mcqs,
    })
    
    revalidatePath("/admin/tests")
    return { success: true, id: newTest._id.toString() }
  } catch (error: any) {
    console.error("Error creating test:", error)
    return { success: false, error: error.message }
  }
}
