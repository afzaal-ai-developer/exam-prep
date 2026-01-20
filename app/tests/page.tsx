import { Sidebar } from "@/components/sidebar"
import { TestsContent } from "@/components/tests-content"
import connectDB from "@/lib/mongodb"
import Test from "@/models/Test"
import TestResult from "@/models/TestResult"
import Course from "@/models/Course"
import Chapter from "@/models/Chapter"
import { createClient } from "@/lib/supabase/server"

export default async function TestsPage() {
  await connectDB()
  
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  // Ensure models are registered
  console.log(Course.modelName)
  console.log(Chapter.modelName)
  
  // 1. Fetch all available tests
  const allTests = await Test.find({})
    .populate("courseId")
    .populate("chapterId")
    .sort({ createdAt: -1 })
    .lean()

  // 2. Fetch user's completed results
  let completedResults: any[] = []
  if (user) {
    completedResults = await TestResult.find({ userId: user.id })
      .populate({
        path: "testId",
        populate: [
           { path: "courseId" },
           { path: "chapterId" }
        ]
      })
      .sort({ createdAt: -1 }) // Newest first
      .lean()
  }

  // Filter to keep only the latest result per test for display and stats
  const latestResultsMap = new Map();
  completedResults.forEach((result: any) => {
      const tId = result.testId?._id?.toString();
      // Since sorted by createdAt desc, the first one we see is the latest
      if (tId && !latestResultsMap.has(tId)) {
          latestResultsMap.set(tId, result);
      }
  });
  const latestResults = Array.from(latestResultsMap.values());

  // 3. Process Completed Tests (Use latestResults)
  const formattedCompletedTests = latestResults.map((result: any) => {
    const test = result.testId || {}
    const course = test.courseId || {}
    const chapter = test.chapterId || {}

    return {
      id: result._id.toString(), // Result ID
      testId: test._id?.toString(),
      subject: course.title || "Unknown Subject",
      topic: test.title || chapter.title || "Unknown Topic",
      score: result.score,
      totalQuestions: result.totalQuestions,
      correctAnswers: result.correctAnswers,
      date: new Date(result.createdAt).toLocaleDateString(),
      status: result.score >= 50 ? "passed" : "failed", // Assuming 50% passing
      timeTaken: "N/A", 
    }
  })

  // 4. Process Available Tests 
  // We still use the full set of results to check if ANY attempt exists, 
  // so we know if it should be in "Available" or "Completed" list.
  // Actually, if I have taken it, it's "Completed". 
  const completedTestIds = new Set(completedResults.map((r: any) => r.testId?._id?.toString()))
  const availableTests = allTests.filter((test: any) => !completedTestIds.has(test._id.toString()))

  const formattedAvailableTests = availableTests.map((test: any) => ({
    id: test._id.toString(),
    subject: test.courseId?.title || "Unknown Subject",
    topic: test.title || test.chapterId?.title || "Unknown Topic",
    questions: test.mcqs?.length || 0,
    duration: `${Math.ceil((test.mcqs?.length || 0) * 1.5)} min`,
    difficulty: test.priority || "Medium",
  }))

  // 5. Calculate Stats (Use latestResults to reflect current standing)
  const totalTests = latestResults.length
  const passedCount = latestResults.filter((r: any) => r.score >= 50).length
  const totalScore = latestResults.reduce((acc: number, r: any) => acc + (r.score || 0), 0)
  const avgScore = totalTests > 0 ? Math.round(totalScore / totalTests) : 0
  const bestScore = totalTests > 0 ? Math.max(...latestResults.map((r: any) => r.score || 0)) : 0

  const stats = {
    totalTests,
    passed: passedCount,
    avgScore,
    bestScore
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <TestsContent 
           initialAvailableTests={formattedAvailableTests} 
           completedTests={formattedCompletedTests}
           stats={stats}
        />
      </main>
    </div>
  )
}
