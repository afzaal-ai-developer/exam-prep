"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import connectDB from "@/lib/mongodb"
import Course from "@/models/Course"
import Chapter from "@/models/Chapter"
import { z } from "zod"

const courseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  totalChapters: z.coerce.number().min(0),
  totalMarks: z.coerce.number().min(0).default(100),
  subjectiveMarks: z.coerce.number().min(0).default(0),
  objectiveMarks: z.coerce.number().min(0).default(0),
  color: z.string().default("bg-blue-500"),
  classLevel: z.enum(["9th", "10th"]).default("9th"),
  topics: z.string().transform((str) => str.split(",").map((s) => s.trim()).filter((s) => s !== "")),
  aiVoiceAgentConfig: z.string().optional(),
})

export async function createCourse(formData: FormData) {
  const rawData = {
    title: formData.get("title"),
    description: formData.get("description"),
    totalChapters: formData.get("totalChapters"),
    totalMarks: formData.get("totalMarks"),
    subjectiveMarks: formData.get("subjectiveMarks"),
    objectiveMarks: formData.get("objectiveMarks"),
    color: formData.get("color"),
    classLevel: formData.get("classLevel") || undefined,
    topics: formData.get("topics"),
    aiVoiceAgentConfig: formData.get("aiVoiceAgentConfig"),
  }

  const validatedData = courseSchema.parse(rawData)

  await connectDB()
  
  await Course.create({
    ...validatedData,
    isPublished: true, // Auto-publish for now
  })

  revalidatePath("/admin/courses")
  redirect("/admin/courses")
}

export async function deleteCourse(courseId: string) {
  await connectDB()
  await Course.findByIdAndDelete(courseId)
  revalidatePath("/admin/courses")
  redirect("/admin/courses")
}

export async function updateCourse(courseId: string, formData: FormData) {
  const rawData = {
    title: formData.get("title"),
    description: formData.get("description"),
    totalChapters: formData.get("totalChapters"),
    totalMarks: formData.get("totalMarks"),
    subjectiveMarks: formData.get("subjectiveMarks"),
    objectiveMarks: formData.get("objectiveMarks"),
    color: formData.get("color"),
    classLevel: formData.get("classLevel") || undefined,
    topics: formData.get("topics"),
    aiVoiceAgentConfig: formData.get("aiVoiceAgentConfig"),
  }

  const validatedData = courseSchema.parse(rawData)

  await connectDB()

  await Course.findByIdAndUpdate(courseId, {
    ...validatedData,
  })

  revalidatePath("/admin/courses")
  revalidatePath(`/admin/courses/${courseId}`)
  redirect(`/admin/courses/${courseId}`)
}

export async function createChapter(courseId: string, formData: FormData) {
  const title = formData.get("title") as string
  if (!title) return
  
  const totalMarks = Number(formData.get("totalMarks")) || 0
  const subjectiveMarks = Number(formData.get("subjectiveMarks")) || 0
  const objectiveMarks = Number(formData.get("objectiveMarks")) || 0
  const priority = formData.get("priority") || "Medium"
  const summary = formData.get("summary") as string || ""
  const context = formData.get("context") as string || ""

  console.log("Creating Chapter:", { title, totalMarks, subjectiveMarks, objectiveMarks, priority, summary })

  await connectDB()
  
  // Find highest order to append to end
  const lastChapter = await Chapter.findOne({ courseId }).sort({ order: -1 })
  const newOrder = lastChapter ? lastChapter.order + 1 : 1

  const newChapter = await Chapter.create({
    courseId,
    title,
    order: newOrder,
    totalMarks,
    subjectiveMarks,
    objectiveMarks,
    summary,
    context,
    priority,
    topics: []
  })
  
  console.log("Chapter created in DB:", newChapter)

  revalidatePath(`/admin/courses/${courseId}`)
  redirect(`/admin/courses/${courseId}`)
}

export async function deleteChapter(chapterId: string, courseId: string) {
  await connectDB()
  await Chapter.findByIdAndDelete(chapterId)
  revalidatePath(`/admin/courses/${courseId}`)
  redirect(`/admin/courses/${courseId}`)
}

export async function addTopic(chapterId: string, courseId: string, formData: FormData) {
  const title = formData.get("title") as string
  const content = formData.get("content") as string
  const priority = formData.get("priority") || "Medium"
  
  if (!title) return

  console.log("Adding Topic:", { title, content, priority })

  await connectDB()
  
  await Chapter.findByIdAndUpdate(chapterId, {
    $push: { topics: { title, content, priority } }
  })

  revalidatePath(`/admin/courses/${courseId}/chapters/${chapterId}`)
  redirect(`/admin/courses/${courseId}/chapters/${chapterId}`)
}

export async function deleteTopic(chapterId: string, topicId: string, path: string) {
  await connectDB()
  
  await Chapter.findByIdAndUpdate(chapterId, {
    $pull: { topics: { _id: topicId } }
  })

  revalidatePath(path)
}

export async function updateTopic(chapterId: string, courseId: string, topicId: string, formData: FormData) {
  const title = formData.get("title") as string
  const content = formData.get("content") as string
  const priority = formData.get("priority")

  if (!title) return

  await connectDB()

  await Chapter.findOneAndUpdate(
    { "_id": chapterId, "topics._id": topicId },
    {
      "$set": {
        "topics.$.title": title,
        "topics.$.content": content,
        "topics.$.priority": priority
      }
    }
  )

  const path = `/admin/courses/${courseId}/chapters/${chapterId}`
  revalidatePath(path)
  redirect(path)
}
