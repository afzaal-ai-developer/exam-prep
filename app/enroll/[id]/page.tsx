import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Check, ArrowLeft } from "lucide-react"
import Link from "next/link"
import connectDB from "@/lib/mongodb"
import Course from "@/models/Course"
import Subject from "@/models/Subject"
import { createClient } from "@/lib/supabase/server"
import { enrollInCourse, unenrollFromCourse } from "../actions"
import { redirect, notFound } from "next/navigation"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { id } = await params
  await connectDB()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const course = await Course.findById(id)
  if (!course) {
    notFound()
  }

  // Check enrollment status
  let isEnrolled = false
  if (user) {
    const existingSubject = await Subject.findOne({ userId: user.id, name: course.title })
    isEnrolled = !!existingSubject
  }

  // Create bound server actions
  const enrollAction = enrollInCourse.bind(null, course._id.toString())
  const unenrollAction = unenrollFromCourse.bind(null, course._id.toString())

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <Link href="/enroll" className="flex items-center text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Catalog
      </Link>

      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">{course.title}</h1>
            <div className="flex items-center gap-2">
               <Badge variant="secondary" className="text-sm">{course.totalChapters} Chapters</Badge>
               {course.price > 0 && <Badge variant="outline" className="text-sm">${course.price}</Badge>}
            </div>
          </div>

          <div className="prose dark:prose-invert max-w-none">
            <h3 className="text-xl font-semibold mb-2">About this Course</h3>
            <p className="text-muted-foreground leading-relaxed">
              {course.description || "No description provided."}
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-3">Topics Covered</h3>
            <div className="flex flex-wrap gap-2">
              {course.topics.map((topic: string, index: number) => (
                <Badge key={index} variant="outline" className="px-3 py-1 text-sm">
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Enrollment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className={`aspect-video rounded-lg ${course.color} flex items-center justify-center`}>
                <BookOpen className="h-16 w-16 text-white opacity-80" />
              </div>
              
              {isEnrolled ? (
                <div className="space-y-4">
                  <div className="p-3 bg-green-500/10 text-green-600 rounded-md flex items-center justify-center text-sm font-medium">
                    <Check className="mr-2 h-4 w-4" />
                    You are enrolled
                  </div>
                  <Link href="/subjects" className="block">
                    <Button className="w-full">Go to Dashboard</Button>
                  </Link>
                  <form action={unenrollAction}>
                    <Button type="submit" variant="destructive" className="w-full">
                      Unenroll from Course
                    </Button>
                  </form>
                </div>
              ) : (
                <form action={enrollAction}>
                   <Button type="submit" size="lg" className="w-full font-semibold">
                     Enroll Now
                   </Button>
                   <p className="text-xs text-center text-muted-foreground mt-3">
                     Start learning immediately after enrollment.
                   </p>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
