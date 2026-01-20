export const dynamic = "force-dynamic";

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, CheckCircle } from "lucide-react"
import connectDB from "@/lib/mongodb"
import Course from "@/models/Course"
import Subject from "@/models/Subject" // We'll need this to check existing enrollments later
import { createClient } from "@/lib/supabase/server"
import { unenrollFromCourse } from "./actions"
import { AppHeader } from "@/components/app-header"

export default async function EnrollPage() {
  await connectDB()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let courseQuery: any = { isPublished: true }

  if (user?.user_metadata?.student_class) {
    let studentClass = user.user_metadata.student_class
    // Normalize "9" to "9th" and "10" to "10th"
    if (studentClass === "9") studentClass = "9th"
    if (studentClass === "10") studentClass = "10th"

    // Match exact class level OR courses that have no class level set (legacy)
    courseQuery.$or = [
      { classLevel: studentClass },
      { classLevel: { $exists: false } }
    ]
  }

  // Fetch published courses filtered by class
  const courses = await Course.find(courseQuery).sort({ createdAt: -1 })

  // If user is logged in, find which courses they already have
  let enrolledCourseNames: string[] = []
  if (user) {
    const existingSubjects = await Subject.find({ userId: user.id }).select('name')
    enrolledCourseNames = existingSubjects.map(s => s.name)
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <AppHeader 
        title="Course Catalog" 
        subtitle="Explore and enroll in new subjects to start learning." 
        showSearch={true} 
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {courses.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No courses available at the moment. Check back soon!
          </div>
        ) : (
          courses.map((course) => {
            const isEnrolled = enrolledCourseNames.includes(course.title)
            const unenrollAction = unenrollFromCourse.bind(null, course._id.toString())

            return (
              <Card key={course._id} className="flex flex-col h-full hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className={`p-2 rounded-lg ${course.color} bg-opacity-10 w-fit`}>
                      <BookOpen className={`h-6 w-6 text-foreground`} />
                    </div>
                    {isEnrolled && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100">
                        <CheckCircle className="w-3 h-3 mr-1" /> Enrolled
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="mt-4 text-xl">{course.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                    {course.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {course.topics.slice(0, 3).map((topic: string) => (
                      <Badge key={topic} variant="outline" className="text-xs">
                        {topic}
                      </Badge>
                    ))}
                    {course.topics.length > 3 && (
                      <Badge variant="outline" className="text-xs">+{course.topics.length - 3}</Badge>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="pt-0 mt-auto">
                  {isEnrolled ? (
                    <div className="w-full flex gap-2">
                      <Link href="/subjects" className="flex-1">
                        <Button variant="outline" className="w-full">Go to Course</Button>
                      </Link>
                      <form action={unenrollAction} className="flex-1">
                        <Button type="submit" variant="outline" className="hover:bg-destructive!  w-full border-destructive/50! bg-destructive/30!">Unenroll</Button>
                      </form>
                    </div>
                  ) : (
                    <Link href={`/enroll/${course._id}`} className="w-full">
                      <Button className="w-full">View Details</Button>
                    </Link>
                  )}
                </CardFooter>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
