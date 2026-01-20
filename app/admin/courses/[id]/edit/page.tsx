import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { updateCourse } from "../../../actions"
import Link from "next/link"
import connectDB from "@/lib/mongodb"
import Course from "@/models/Course"
import { notFound } from "next/navigation"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditCoursePage({ params }: PageProps) {
  const { id } = await params
  await connectDB()
  
  const course = await Course.findById(id)
  if (!course) {
    notFound()
  }

  const updateAction = updateCourse.bind(null, course._id.toString())

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Edit Course</h1>
        <Link href={`/admin/courses/${course._id}`}>
          <Button variant="ghost">Cancel</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Course Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Course Title</Label>
              <Input 
                id="title" 
                name="title" 
                defaultValue={course.title} 
                required 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea 
                id="description" 
                name="description" 
                defaultValue={course.description} 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="totalChapters">Total Chapters</Label>
                <Input 
                  id="totalChapters" 
                  name="totalChapters" 
                  type="number" 
                  min="0" 
                  defaultValue={course.totalChapters} 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalMarks">Total Marks</Label>
                <Input 
                  id="totalMarks" 
                  name="totalMarks" 
                  type="number" 
                  min="0" 
                  defaultValue={course.totalMarks} 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subjectiveMarks">Subjective Marks</Label>
                <Input 
                  id="subjectiveMarks" 
                  name="subjectiveMarks" 
                  type="number" 
                  min="0" 
                  defaultValue={course.subjectiveMarks || 0} 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="objectiveMarks">Objective Marks</Label>
                <Input 
                  id="objectiveMarks" 
                  name="objectiveMarks" 
                  type="number" 
                  min="0" 
                  defaultValue={course.objectiveMarks || 0} 
                />
              </div>
              
              <div className="space-y-2 col-span-2">
                <Label htmlFor="classLevel">Class Level</Label>
                <select 
                  id="classLevel" 
                  name="classLevel" 
                  defaultValue={course.classLevel || "9th"}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                >
                  <option value="9th">9th Class</option>
                  <option value="10th">10th Class</option>
                </select>
              </div>

              <div className="space-y-2 col-span-2">
                <Label htmlFor="color">Color Theme (Tailwind Class)</Label>
                <select 
                  id="color" 
                  name="color" 
                  defaultValue={course.color}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                >
                  <option value="bg-blue-500">Blue</option>
                  <option value="bg-emerald-500">Emerald</option>
                  <option value="bg-amber-500">Amber</option>
                  <option value="bg-rose-500">Rose</option>
                  <option value="bg-purple-500">Purple</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="topics">Topics (comma separated)</Label>
              <Input 
                id="topics" 
                name="topics" 
                defaultValue={course.topics.join(", ")} 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aiVoiceAgentConfig">AI Voice Agent Embed Code (Optional)</Label>
              <Textarea 
                id="aiVoiceAgentConfig" 
                name="aiVoiceAgentConfig" 
                defaultValue={course.aiVoiceAgentConfig || ""}
                placeholder="Paste the iframe or embed code here..." 
                className="font-mono text-xs"
              />
            </div>

            <Button type="submit" className="w-full">Update Course</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
