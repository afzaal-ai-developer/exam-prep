import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import Chapter from "@/models/Chapter" // We need to check against Chapter topics if we want to calculate %

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  await connectDB()

  const { courseId, topicTitle } = await req.json()

  if (!courseId || !topicTitle) {
    return new NextResponse("Missing params", { status: 400 })
  }

  // 1. Find the Subject document for this user & course
  // Note: Your Subject model has `name` which maps to Course Title.
  // We need to find the subject by courseId? Or by Name?
  // Ideally Subject should store courseId. But currently it stores `name`.
  // Let's assume we find it by name or we need to look up course first.
  
  // Easier: We pass topicTitle. We need to store this in `completedTopics`.
  // Wait, `Subject` model has `completedTopics: string[]`.
  // Are these IDs or Titles?
  // In `app/enroll/actions.ts`: `topics: course.topics` (which are titles string[]).
  // So `completedTopics` should store titles.

  // Let's fetch the Course to get the title to find the Subject
  // OR we assume the client sends the Subject ID? No, client has Course ID.
  const mongoose = require('mongoose');
  const course = await mongoose.model('Course').findById(courseId);
  
  if (!course) {
      return new NextResponse("Course not found", { status: 404 })
  }

  const subject = await Subject.findOne({ userId: user.id, name: course.title })

  if (!subject) {
      return new NextResponse("Subject enrollment not found", { status: 404 })
  }

  // 2. Add topic to completedTopics if not present
  if (!subject.completedTopics.includes(topicTitle)) {
      subject.completedTopics.push(topicTitle)
      
      // 3. Recalculate Progress
      // Total topics in subject vs completed
      // The `topics` field in Subject is just a summary list.
      // Real total topics are in Chapters.
      // Let's fetch all chapters for this course to get accurate total count.
      
      const chapters = await Chapter.find({ courseId: course._id }).lean()
      const allTopics = chapters.flatMap((c: any) => c.topics.map((t: any) => t.title))
      
      const totalTopicsCount = allTopics.length
      const completedCount = subject.completedTopics.length
      
      // Update progress percentage
      if (totalTopicsCount > 0) {
          subject.progress = Math.round((completedCount / totalTopicsCount) * 100)
      }
      
      await subject.save()
  }

  return NextResponse.json({ success: true, progress: subject.progress })
}
