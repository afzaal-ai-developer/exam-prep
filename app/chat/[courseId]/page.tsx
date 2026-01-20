import { Sidebar } from "@/components/sidebar"
import { CourseChatWrapper } from "@/components/course-chat-wrapper"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import Course from "@/models/Course"
import Chapter from "@/models/Chapter"

interface PageProps {
  params: Promise<{
    courseId: string
  }>
}

export default async function CourseChatPage({ params }: PageProps) {
  const { courseId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  // 1. Fetch the specific Course
  const course = await Course.findById(courseId).lean()
  if (!course) {
    redirect("/chat")
  }

  // 2. Verify Enrollment (Fetch Subject)
  const subject = await Subject.findOne({ userId: user.id, name: course.title }).lean()
  
  if (!subject) {
    // User is not enrolled, maybe redirect to enroll or back to chat
    redirect("/subjects") 
  }

  // 3. Fetch Chapters for this course to determine next topic
  const rawChapters = await Chapter.find({ courseId: course._id }).sort({ order: 1 }).lean()

  // Serialize chapters for client component
  const formattedChapters = rawChapters.map((ch: any) => ({
    id: ch._id.toString(),
    title: ch.title,
    order: ch.order,
    topics: ch.topics ? ch.topics.map((t: any) => ({ 
      id: t._id.toString(),
      title: t.title,
      content: t.content 
    })) : []
  }))

  let nextTopicData = null

  // Flatten topics
  const allTopics = rawChapters.flatMap(ch => ch.topics.map(t => ({
    _id: t._id ? t._id.toString() : t.title,
    title: t.title,
    content: t.content
  })))

  // Build Course Context from Chapters
  let courseContext = `Course: ${course.title}\n\n`
  rawChapters.forEach((ch, index) => {
    courseContext += `Chapter ${index + 1}: ${ch.title}\n`
    if (ch.summary) courseContext += `Summary: ${ch.summary}\n`
    if (ch.context) courseContext += `Context: ${ch.context}\n`
    
    if (ch.topics && ch.topics.length > 0) {
       ch.topics.forEach((t: any) => {
         courseContext += `Topic: ${t.title}\n`
         if (t.content) courseContext += `Content: ${t.content}\n`
       })
    }
    courseContext += `\n`
  })

  const completedSet = new Set(subject.completedTopics || [])
  
  // Find first uncompleted
  const nextTopic = allTopics.find(t => !completedSet.has(t._id))
  
  const subjectTopics: Record<string, { title: string, content: string }> = {}

  if (nextTopic) {
    subjectTopics[course.title] = {
      title: nextTopic.title,
      content: nextTopic.content || ""
    }
  }

  const completedTopics = subject.completedTopics || []

  const userName = user.user_metadata?.full_name?.split(" ")[0] || "Student"

  return (
    <div className="flex h-[100dvh] bg-background overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto relative">
        <CourseChatWrapper 
          courseTitle={course.title} 
          chapters={formattedChapters} 
          userName={userName}
          subjectTopics={subjectTopics}
          courseId={courseId}
          courseContext={courseContext}
          completedTopics={completedTopics}
        />
      </main>
    </div>
  )
}
