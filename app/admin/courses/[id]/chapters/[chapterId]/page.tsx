import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { addTopic, deleteTopic, deleteChapter } from "../../../../actions"
import Link from "next/link"
import { ArrowLeft, Trash2, Plus, FileText, Edit } from "lucide-react"
import connectDB from "@/lib/mongodb"
import Chapter, { ITopic } from "@/models/Chapter"
import { notFound, redirect } from "next/navigation"

import mongoose from "mongoose"

interface PageProps {
  params: Promise<{ id: string; chapterId: string }>
}

export default async function ChapterDetailPage({ params }: PageProps) {
  const { id: courseId, chapterId } = await params
  
  if (!mongoose.isValidObjectId(chapterId)) {
    notFound()
  }

  await connectDB()
  
  const rawChapter = await Chapter.findById(chapterId).lean()
  if (!rawChapter) {
    notFound()
  }

  // Serialize the chapter for the UI
  const chapter = {
    ...rawChapter,
    _id: rawChapter._id.toString(),
    createdAt: rawChapter.createdAt.toISOString(),
    updatedAt: rawChapter.updatedAt.toISOString(),
    topics: rawChapter.topics.map((t: any) => ({
      ...t,
      _id: t._id.toString(),
    })),
  }

  const addTopicAction = addTopic.bind(null, chapterId, courseId)
  const deleteChapterAction = deleteChapter.bind(null, chapterId, courseId)

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/admin/courses/${courseId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{chapter.title}</h1>
        </div>
        <form action={deleteChapterAction}>
            <Button variant="destructive" size="sm">
                <Trash2 className="mr-2 h-4 w-4" /> Delete Chapter
            </Button>
        </form>
      </div>

      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
            {/* Add Topic Form */}
            <Card>
                <CardHeader>
                <CardTitle>Add New Topic</CardTitle>
                </CardHeader>
                <CardContent>
                <form action={addTopicAction} className="space-y-4">
                    <div className="space-y-2">
                    <Label htmlFor="title">Topic Title</Label>
                    <Input id="title" name="title" placeholder="Topic name" required />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="priority">Priority</Label>
                      <select 
                        id="priority" 
                        name="priority"
                        defaultValue="Medium"
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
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
                        placeholder="Detailed explanation of the topic..." 
                        className="min-h-[150px]"
                    />
                    </div>
                    <Button type="submit">
                        <Plus className="mr-2 h-4 w-4" /> Add Topic
                    </Button>
                </form>
                </CardContent>
            </Card>

            {/* List Topics */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Topics ({chapter.topics.length})</h3>
                {chapter.topics.length === 0 ? (
                    <div className="text-center py-8 border-2 border-dashed rounded-lg text-muted-foreground">
                        No topics added to this chapter yet.
                    </div>
                ) : (
                    chapter.topics.map((topic: ITopic, index: number) => {
                         const deleteTopicAction = deleteTopic.bind(null, chapterId, topic._id as string, `/admin/courses/${courseId}/chapters/${chapterId}`)

                         return (
                            <Card key={index} className="overflow-hidden">
                                <CardHeader className="bg-muted/30 py-3 flex flex-row items-center justify-between">
                                    <div className="flex items-center gap-2 font-medium">
                                        <FileText className="h-4 w-4 text-primary" />
                                        {topic.title}
                                        <Badge variant="outline" className="text-[10px] h-5 px-1.5 ml-2">
                                          {topic.priority || "Medium"}
                                        </Badge>
                                    </div>
                                                                            <Link href={`/admin/courses/${courseId}/chapters/${chapterId}/topics/${topic._id}/edit`}>
                                                                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
                                                                                    <Edit className="h-4 w-4" />
                                                                                </Button>
                                                                            </Link>
                                                                            <form action={deleteTopicAction}>
                                                                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive/90">
                                                                                    <Trash2 className="h-4 w-4" />
                                                                                </Button>
                                                                            </form>                                </CardHeader>
                                <CardContent className="p-4 text-sm text-muted-foreground whitespace-pre-wrap">
                                    {topic.content || "No content provided."}
                                </CardContent>
                            </Card>
                         )
                    })
                )}
            </div>
        </div>

        <div>
            <Card>
                <CardHeader>
                    <CardTitle>Chapter Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Order</span>
                        <span className="font-medium">{chapter.order}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Marks</span>
                        <span className="font-medium">{chapter.totalMarks || 0}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Priority</span>
                        <span className="font-medium">{chapter.priority || "Medium"}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Created</span>
                        <span className="font-medium">{new Date(chapter.createdAt).toLocaleDateString()}</span>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  )
}
