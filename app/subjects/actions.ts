"use server"

import { revalidatePath } from "next/cache"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import Chapter from "@/models/Chapter"
import Course from "@/models/Course"

export async function completeTopic(subjectId: string, topicTitle: string) {
  await connectDB()

  const subject = await Subject.findById(subjectId)
  if (!subject) return

  // Add topic title to completedTopics if not present
  if (!subject.completedTopics.includes(topicTitle)) {
    subject.completedTopics.push(topicTitle)

    // Recalculate Progress
    // We need to fetch the original course to find all chapters and topics
    // subject.name is the Course Title
    const course = await Course.findOne({ title: subject.name })
    if (course) {
        const chapters = await Chapter.find({ courseId: course._id }).lean()
        const allTopics = chapters.flatMap((c: any) => c.topics.map((t: any) => t.title))
        
        const totalTopicsCount = allTopics.length
        const completedCount = subject.completedTopics.length
        
        if (totalTopicsCount > 0) {
            subject.progress = Math.round((completedCount / totalTopicsCount) * 100)
        }
    }

    await subject.save()
  }

  revalidatePath(`/subjects/${subjectId}`)
  revalidatePath("/subjects")
  revalidatePath("/chat")
}
