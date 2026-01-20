import { Sidebar } from "@/components/sidebar"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import Course from "@/models/Course"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { MessageSquare, BookOpen, ArrowRight, Sparkles } from "lucide-react"

export default async function ChatLandingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  // 1. Fetch enrolled subjects
  const subjects = await Subject.find({ userId: user.id }).lean()
  const subjectNames = subjects.map(s => s.name)

  // 2. Fetch related courses to get IDs and voice config
  const courses = await Course.find({ title: { $in: subjectNames } }).lean()

  const userName = user.user_metadata?.full_name?.split(" ")[0] || "Student"

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6 sm:p-10">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">AI Tutor & Study Companion</h1>
            <p className="text-muted-foreground text-lg">
              Select a subject to start a chat session or practice with the voice agent.
            </p>
          </div>

          {subjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 border rounded-xl border-dashed bg-card">
              <div className="bg-muted p-6 rounded-full inline-flex">
                <BookOpen className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold">No Subjects Enrolled</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                You haven't enrolled in any subjects yet. Visit the Subjects page to get started.
              </p>
              <Link href="/subjects">
                <Button>Browse Subjects</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => {
                const subject = subjects.find(s => s.name === course.title)
                const hasVoiceAgent = course.aiVoiceAgentConfig && course.aiVoiceAgentConfig !== ""
                
                return (
                  <Card key={course._id.toString()} className="flex flex-col h-full hover:shadow-md transition-shadow border-2 hover:border-primary/20">
                    <CardHeader>
                      <div className={`w-12 h-12 rounded-lg ${course.color || "bg-blue-500"} flex items-center justify-center mb-4`}>
                        <BookOpen className="text-white h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl">{course.title}</CardTitle>
                      <CardDescription>{course.classLevel || "9th Class"} • {subject?.progress || 0}% Complete</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="text-sm text-muted-foreground">
                        Continue your learning journey in {course.title}. Ask questions or practice verbally.
                      </p>
                    </CardContent>
                    <CardFooter className="pt-0">
                      <Link href={`/chat/${course._id}`} className="w-full">
                        <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                          <Sparkles className="mr-2 h-4 w-4" />
                          Start Preparation
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
