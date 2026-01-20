import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PlusCircle } from "lucide-react"
import connectDB from "@/lib/mongodb"
import Course from "@/models/Course"

export default async function AdminCoursesPage() {
  await connectDB()
  const courses = await Course.find({}).sort({ createdAt: -1 })

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Courses</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {courses.length === 0 ? (
          <div className="col-span-full text-center p-10 border rounded-lg border-dashed text-muted-foreground">
            No courses found. Create your first one!
          </div>
        ) : (
          courses.map((course) => (
            <Link key={course._id} href={`/admin/courses/${course._id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {course.title}
                  </CardTitle>
                  <div className={`h-4 w-4 rounded-full ${course.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{course.totalChapters} Chapters</div>
                  <p className="text-xs text-muted-foreground">
                    {course.isPublished ? "Published" : "Draft"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {course.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
      <div className="flex justify-start"> {/* Use justify-start to align left */}
        <Link href="/admin/courses/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Course
          </Button>
        </Link>
      </div>
    </div>
  )
}
