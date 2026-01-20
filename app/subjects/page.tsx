import { SubjectsContent, ContinueLearningItem } from "@/components/subjects-content"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import Course from "@/models/Course"
import Chapter from "@/models/Chapter"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { formatDistanceToNow } from "date-fns"

export default async function SubjectsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  // Fetch only the subjects enrolled by the current user
  const rawSubjects = await Subject.find({ userId: user.id }).lean()

  // Convert MongoDB documents to plain objects (serialize IDs and Dates)
  const subjects = rawSubjects.map(sub => ({
    _id: sub._id.toString(),
    name: sub.name,
    progress: sub.progress,
    chapters: sub.chapters,
    completedChapters: sub.completedChapters,
    topics: sub.topics,
    color: sub.color,
    lightColor: sub.lightColor,
    textColor: sub.textColor,
    completedTopics: sub.completedTopics || [],
    updatedAt: sub.updatedAt,
  }))

  // Calculate Continue Learning Items
  const continueLearningItems: ContinueLearningItem[] = []
  
  // Optimization: Fetch all related courses and chapters in bulk
  const subjectNames = subjects.map(s => s.name)
  const courses = await Course.find({ title: { $in: subjectNames } }).lean()
  const courseIds = courses.map(c => c._id)
  const allChapters = await Chapter.find({ courseId: { $in: courseIds } }).sort({ order: 1 }).lean()

  // Helper to find uncompleted topics for a subject
  const getUncompletedTopics = (subject: any, limit: number) => {
    const course = courses.find(c => c.title === subject.name)
    if (!course) return []

    const courseChapters = allChapters.filter(ch => ch.courseId.toString() === course._id.toString())
    
    // Flatten all topics from sorted chapters
    const allTopics = courseChapters.flatMap(ch => ch.topics.map(t => ({
      ...t,
      // We assume topic ID is consistent. If not, we might need a better unique identifier.
      // Assuming t._id exists as string or Object.
      _id: t._id ? t._id.toString() : t.title // Fallback if no ID
    })))

    const completedSet = new Set(subject.completedTopics || [])
    
    // Filter uncompleted
    const uncompleted = allTopics.filter(t => !completedSet.has(t._id))
    
    return uncompleted.slice(0, limit).map(t => ({
      subject: subject.name,
      topic: t.title,
      time: formatDistanceToNow(new Date(subject.updatedAt), { addSuffix: true }),
      color: subject.color,
      href: `/subjects/${subject._id}`
    }))
  }

  if (subjects.length === 1) {
    // Single subject: show next 3 topics
    const items = getUncompletedTopics(subjects[0], 3)
    continueLearningItems.push(...items)
  } else if (subjects.length > 1) {
    // Multiple subjects: show next 1 topic for each
    for (const sub of subjects) {
      const items = getUncompletedTopics(sub, 1)
      if (items.length > 0) {
        continueLearningItems.push(items[0])
      }
    }
  }

  return <SubjectsContent userSubjects={subjects} continueLearningItems={continueLearningItems} />
}