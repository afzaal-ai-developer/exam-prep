import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createChapter } from "../../../../actions"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

interface PageProps {
  params: Promise<{ id: string }>
}
export default async function NewChapterPage({ params }: PageProps) {
  const { id } = await params

  const createAction = createChapter.bind(null, id)

  return (
    <div className="p-4 sm:p-6">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href={`/admin/courses/${id}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            Add New Chapter
          </h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Chapter Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Chapter Title</Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="e.g. Introduction to Mechanics"
                  required
                  autoFocus
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="summary">Summary</Label>
                <Textarea
                  id="summary"
                  name="summary"
                  placeholder="Brief summary of the chapter content..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="context">Context (for AI)</Label>
                <Textarea
                  id="context"
                  name="context"
                  placeholder="Additional context, key concepts, or syllabus requirements for the AI..."
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="totalMarks">Total Marks</Label>
                  <Input id="totalMarks" name="totalMarks" type="number" min="0" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subjectiveMarks">Subjective</Label>
                  <Input id="subjectiveMarks" name="subjectiveMarks" type="number" min="0" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="objectiveMarks">Objective</Label>
                  <Input id="objectiveMarks" name="objectiveMarks" type="number" min="0" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <select
                  id="priority"
                  name="priority"
                  defaultValue="Medium"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm"
                >
                  <option value="Very High">Very High</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                  <option value="Very Low">Very Low</option>
                </select>
              </div>

              <Button type="submit" className="w-full">
                Create Chapter
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>  
  )
}
