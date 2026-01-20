import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { updateTopic } from "../../../../../../../actions"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import connectDB from "@/lib/mongodb"
import Chapter from "@/models/Chapter"
import { notFound } from "next/navigation"
import mongoose from "mongoose"

interface PageProps {
  params: Promise<{ id: string; chapterId: string; topicId: string }>
}


  
export default async function EditTopicPage({ params }: PageProps)
{
  const { id: courseId, chapterId, topicId } = await params

  if (
    !mongoose.isValidObjectId(chapterId) ||
    !mongoose.isValidObjectId(topicId)
  ) {
    notFound()
  }

  await connectDB()

  const chapter = await Chapter.findOne(
    { _id: chapterId, "topics._id": topicId },
    { "topics.$": 1 }
  ).lean()

  if (!chapter || !chapter.topics || chapter.topics.length === 0) {
    notFound()
  }

  const topic = chapter.topics[0]
  const updateAction = updateTopic.bind(null, chapterId, courseId, topicId)

  return (
    <div className="p-4 sm:p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href={`/admin/courses/${courseId}/chapters/${chapterId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">Edit Topic</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Topic Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={updateAction} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Topic Title</Label>
                <Input
                  id="title"
                  name="title"
                  defaultValue={topic.title}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <select
                  id="priority"
                  name="priority"
                  defaultValue={topic.priority || "Medium"}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm"
                >
                  <option value="Very High">Very High</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                  <option value="Very Low">Very Low</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Explanation / Content</Label>
                <Textarea
                  id="content"
                  name="content"
                  defaultValue={topic.content}
                  className="min-h-[200px]"
                />
              </div>

              <Button type="submit" className="w-full">
                Update Topic
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>  
  )
}
