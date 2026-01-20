import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createCourse } from "../../actions"
import Link from "next/link"

export default function NewCoursePage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Create New Course</h1>
        <Link href="/admin/courses">
          <Button variant="ghost">Cancel</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Course Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createCourse} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Course Title</Label>
              <Input id="title" name="title" placeholder="e.g. Advanced Physics" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder="Course overview..." />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="totalChapters">Total Chapters</Label>
                <Input id="totalChapters" name="totalChapters" type="number" min="0" placeholder="12" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalMarks">Total Marks</Label>
                <Input id="totalMarks" name="totalMarks" type="number" min="0" placeholder="100" defaultValue="100" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subjectiveMarks">Subjective Marks</Label>
                <Input id="subjectiveMarks" name="subjectiveMarks" type="number" min="0" placeholder="60" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="objectiveMarks">Objective Marks</Label>
                <Input id="objectiveMarks" name="objectiveMarks" type="number" min="0" placeholder="40" />
              </div>
              
              <div className="space-y-2 col-span-2">
                <Label htmlFor="classLevel">Class Level</Label>
                <select 
                  id="classLevel" 
                  name="classLevel" 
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
              <Input id="topics" name="topics" placeholder="Mechanics, Optics, Waves" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aiVoiceAgentConfig">AI Voice Agent Embed Code (Optional)</Label>
              <Textarea 
                id="aiVoiceAgentConfig" 
                name="aiVoiceAgentConfig" 
                placeholder="Paste the iframe or embed code here..." 
                className="font-mono text-xs"
              />
            </div>

            <Button type="submit" className="w-full">Create Course</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
