import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, BookOpen, Trash2, Edit, Plus, FileText } from "lucide-react"
import Link from "next/link"
import connectDB from "@/lib/mongodb"
import Course from "@/models/Course"
import Chapter from "@/models/Chapter"
import { notFound } from "next/navigation"
import { deleteCourse } from "../../actions"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function AdminCourseDetailPage({ params }: PageProps) {
  const { id } = await params
  await connectDB()
  
  const course = await Course.findById(id)
  if (!course) {
    notFound()
  }

  const chapters = await Chapter.find({ courseId: id }).sort({ order: 1 })
  const deleteAction = deleteCourse.bind(null, course._id.toString())

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/courses">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">{course.title}</h1>
          <Badge variant={course.isPublished ? "default" : "secondary"}>
            {course.isPublished ? "Published" : "Draft"}
          </Badge>
        </div>
        <div className="flex gap-2">
          <Link href={`/admin/courses/${course._id}/edit`}>
            <Button variant="outline" size="sm">
              <Edit className="mr-2 h-4 w-4" /> Edit
            </Button>
          </Link>
          
          <form action={deleteAction}>
            <Button variant="destructive" size="sm" type="submit">
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </Button>
          </form>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Chapters</CardTitle>
              <Link href={`/admin/courses/${course._id}/chapters/new`}>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" /> Add Chapter
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {chapters.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground border-2 border-dashed rounded-lg">
                  No chapters added yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {chapters.map((chapter) => (
                    <div key={chapter._id} className="flex items-center justify-between p-3 border rounded-lg bg-card hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 flex items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm shrink-0">
                          {chapter.order}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                             <h4 className="font-medium">{chapter.title}</h4>
                             <Badge variant="outline" className="text-[10px] h-5 px-1.5">{chapter.priority || "Medium"}</Badge>
                          </div>
                          <div className="flex gap-3 text-xs text-muted-foreground mt-1">
                            <span>{chapter.topics.length} topics</span>
                            <span>•</span>
                            <span>Marks: {chapter.totalMarks || 0} (S: {chapter.subjectiveMarks || 0}, O: {chapter.objectiveMarks || 0})</span>
                          </div>
                        </div>
                      </div>
                      <Link href={`/admin/courses/${course._id}/chapters/${chapter._id}`}>
                        <Button variant="outline" size="sm">Manage</Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {course.description || "No description provided."}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-muted-foreground">Chapters</span>
                <span className="font-semibold">{chapters.length} / {course.totalChapters}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-muted-foreground">Total Marks</span>
                <span className="font-semibold">{course.totalMarks || 0}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-muted-foreground">Subjective</span>
                <span className="font-semibold">{course.subjectiveMarks || 0}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-muted-foreground">Objective</span>
                <span className="font-semibold">{course.objectiveMarks || 0}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-muted-foreground">Price</span>
                <span className="font-semibold">{course.price > 0 ? `$${course.price}` : "Free"}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-muted-foreground">Color Theme</span>
                <div className="flex items-center gap-2">
                  <div className={`h-4 w-4 rounded-full ${course.color}`} />
                  <span className="text-sm font-mono">{course.color}</span>
                </div>
              </div>
              <div className="pt-2">
                <div className={`aspect-video rounded-lg ${course.color} flex items-center justify-center`}>
                  <BookOpen className="h-12 w-12 text-white opacity-80" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Topics (Overview)</CardTitle>
            </CardHeader>
            <CardContent>
              {course.topics.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {course.topics.map((topic: string, index: number) => (
                    <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
                      {topic}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground italic text-sm">No summary topics defined.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
