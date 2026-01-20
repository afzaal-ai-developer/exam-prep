import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import Course from "@/models/Course"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Mic, Sparkles } from "lucide-react"
import { Sidebar } from "@/components/sidebar"

export default async function VoiceAgentSelectionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  // 1. Fetch Enrolled Subjects
  const subjects = await Subject.find({ userId: user.id }).lean()
  const subjectNames = subjects.map(s => s.name)

  // 2. Fetch Corresponding Courses
  const courses = await Course.find({ 
    title: { $in: subjectNames }
  }).lean()

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center p-4 border-b shrink-0">
          <Link href="/chat">
            <Button variant="ghost" size="icon" className="mr-2">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">Select Voice Agent</h1>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <div className="container mx-auto max-w-5xl space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tight">Your AI Tutors</h2>
              <p className="text-muted-foreground">
                Choose a subject to start a voice conversation with your personalized AI tutor.
              </p>
            </div>

            {courses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 border rounded-lg border-dashed">
                <div className="bg-muted p-6 rounded-full inline-flex">
                  <Mic className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold">No Enrolled Courses</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  You are not enrolled in any courses yet. Enroll in a course to start using the AI Voice Agent.
                </p>
                <Link href="/chat">
                  <Button>Return to Chat</Button>
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {courses.map((course) => (
                  <Link key={course._id.toString()} href={`/voice-agent/${course._id}`} className="block h-full">
                    <Card className="h-full hover:shadow-lg transition-all cursor-pointer border-2 hover:border-primary/50 group">
                      <CardHeader>
                        <div className={`w-12 h-12 rounded-lg ${course.color || "bg-blue-500"} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                          <Mic className="text-white h-6 w-6" />
                        </div>
                        <CardTitle className="text-xl">{course.title}</CardTitle>
                        <CardDescription>{course.classLevel || "9th Class"}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          Practice verbal questions, get explanations, and improve your understanding of {course.title} through natural conversation.
                        </p>
                      </CardContent>
                      <CardFooter>
                        <Button className="w-full group-hover:bg-primary/90">
                          <Sparkles className="mr-2 h-4 w-4" />
                          Start Session
                        </Button>
                      </CardFooter>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}