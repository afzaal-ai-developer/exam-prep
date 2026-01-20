import { Sidebar } from "@/components/sidebar"
import { DashboardContent } from "@/components/dashboard-content"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import StudySession from "@/models/StudySession"
import Course from "@/models/Course" 
import TestResult from "@/models/TestResult"
import Test from "@/models/Test" 
import Chapter from "@/models/Chapter"
import ScheduleEvent from "@/models/ScheduleEvent"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { startOfWeek, endOfWeek } from 'date-fns'

function formatEventDate(date: Date) {
  const now = new Date()
  const tomorrow = new Date(now)
  tomorrow.setDate(tomorrow.getDate() + 1)

  if (date.toDateString() === now.toDateString()) {
    return "Today"
  } else if (date.toDateString() === tomorrow.toDateString()) {
    return "Tomorrow"
  } else {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }
}

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()
  
  // Ensure models are registered
  console.log(Test.modelName)
  console.log(Chapter.modelName)

  const now = new Date() // Define 'now' once here for reuse

  // 1. Fetch Subjects & Progress
  const subjects = await Subject.find({ userId: user.id }).lean()

  let overallProgress = 0
  if (subjects.length > 0) {
    const totalProgressSum = subjects.reduce((sum, sub) => sum + sub.progress, 0)
    overallProgress = Math.round(totalProgressSum / subjects.length)
  }

  let totalChaptersDone = 0
  let totalChaptersAllSubjects = 0

  for (const sub of subjects) {
    totalChaptersDone += sub.completedChapters || 0
    const associatedCourse = await Course.findOne({ title: sub.name }).lean()
    if (associatedCourse) {
      totalChaptersAllSubjects += associatedCourse.totalChapters || 0
    }
  }

  // 2. Fetch Study Hours for current week
  const now1 = new Date()
  const weekStart = startOfWeek(now1, { weekStartsOn: 0 }) // Sunday
  const weekEnd = endOfWeek(now1, { weekStartsOn: 0 })   // Saturday

  const studySessionsThisWeek = await StudySession.find({
    userId: user.id,
    startTime: { $gte: weekStart, $lte: weekEnd },
  }).lean()

  const studyMinutesThisWeek = studySessionsThisWeek.reduce((sum, session) => sum + session.durationMinutes, 0)
  const studyHoursThisWeek = Math.round(studyMinutesThisWeek / 60)

  // 3. Fetch Test Stats
  const allResults = await TestResult.find({ userId: user.id }).lean()
  
  // Total unique tests completed
  const uniqueTestIds = new Set(allResults.map((r: any) => r.testId.toString()))
  const totalTestsCompleted = uniqueTestIds.size

  // Tests completed this month
  const now2 = new Date()
  const firstDayOfMonth = new Date(now2.getFullYear(), now2.getMonth(), 1)
  const resultsThisMonth = allResults.filter((r: any) => new Date(r.createdAt) >= firstDayOfMonth)
  const uniqueTestsThisMonth = new Set(resultsThisMonth.map((r: any) => r.testId.toString())).size

  // 4. Fetch Recent Tests (latest 5)
  const recentResults = await TestResult.find({ userId: user.id })
    .populate({
      path: "testId",
      populate: [
          { path: "courseId" },
          { path: "chapterId" }
      ]
    })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean()

  const formattedRecentTests = recentResults.map((result: any) => {
    const test = result.testId || {}
    const course = test.courseId || {}
    const chapter = test.chapterId || {}
    
    return {
      subject: course.title || "Unknown Subject",
      topic: test.title || chapter.title || "Unknown Topic",
      score: result.score,
      total: 100, 
      date: new Date(result.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      status: result.score >= 50 ? "passed" : "needs-improvement",
    }
  })

  // 4.1 Calculate Performance Stats
  const getAvgScore = (results: any[]) => {
    if (results.length === 0) return 0
    const sum = results.reduce((acc, curr) => acc + curr.score, 0)
    return Math.round(sum / results.length)
  }

  // Weekly (Last 7 Days)
  const weeklyPerformance = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toDateString()
    
    const dayResults = allResults.filter((r: any) => new Date(r.createdAt).toDateString() === dateStr)
    weeklyPerformance.push({
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      score: getAvgScore(dayResults)
    })
  }

  // Monthly (Last 30 Days)
  const monthlyPerformance = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toDateString()
    
    const dayResults = allResults.filter((r: any) => new Date(r.createdAt).toDateString() === dateStr)
    monthlyPerformance.push({
      day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      score: getAvgScore(dayResults)
    })
  }

  // Yearly (Last 12 Months)
  const yearlyPerformance = []
  for (let i = 11; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    
    const monthResults = allResults.filter((r: any) => {
        const rDate = new Date(r.createdAt)
        return rDate.getMonth() === d.getMonth() && rDate.getFullYear() === d.getFullYear()
    })

    yearlyPerformance.push({
      day: d.toLocaleDateString("en-US", { month: "short" }),
      score: getAvgScore(monthResults)
    })
  }

  // 5. Fetch Upcoming Events

  const upcomingEvents = await ScheduleEvent.find({
    userId: user.id,
    startTime: { $gte: new Date() },
  })
    .sort({ startTime: 1 })
    .limit(3)
    .lean()

  const formattedUpcomingEvents = upcomingEvents.map((event: any) => ({
    subject: event.title,
    time: event.type === 'assignment' ? 'Due' : new Date(event.startTime).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
    date: formatEventDate(event.startTime),
    type: event.type === 'exam' || event.type === 'test' ? 'test' : event.type === 'class' ? 'class' : 'assignment',
  }))

  const userName = user.user_metadata?.full_name?.split(" ")[0] || "Student"

  const formattedSubjects = subjects.map((sub: any) => ({
    name: sub.name,
    progress: sub.progress,
    color: sub.color || "bg-primary"
  }))

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <DashboardContent 
          userName={userName}
          overallProgress={overallProgress}
          totalChaptersDone={totalChaptersDone}
          totalChaptersAllSubjects={totalChaptersAllSubjects}
          studyHoursThisWeek={studyHoursThisWeek}
          recentTests={formattedRecentTests}
          totalTestsCompleted={totalTestsCompleted}
          testsThisMonth={uniqueTestsThisMonth}
          upcomingEvents={formattedUpcomingEvents}
          subjects={formattedSubjects}
          weeklyPerformance={weeklyPerformance}
          monthlyPerformance={monthlyPerformance}
          yearlyPerformance={yearlyPerformance}
        />
      </main>
    </div>
  )
}


