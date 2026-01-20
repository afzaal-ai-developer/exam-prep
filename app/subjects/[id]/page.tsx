import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { ArrowLeft, PlayCircle, CheckCircle, Lock, BookOpen } from "lucide-react"
import Link from "next/link"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import Course from "@/models/Course"
import Chapter from "@/models/Chapter"
import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import { completeTopic } from "../actions" // Import the new action

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function SubjectDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  // 1. Fetch the Enrolled Subject (User's progress)
  const subject = await Subject.findById(id)
  
  if (!subject) {
    notFound()
  }

  if (subject.userId !== user.id) {
    redirect("/subjects")
  }

  // 2. Fetch the Original Course (to find the Course ID for chapters)
  const course = await Course.findOne({ title: subject.name })

  if (!course) {
    return <div className="p-6">Error: Original course content not found.</div>
  }

  // 3. Fetch Chapters
  const rawChapters = await Chapter.find({ courseId: course._id }).sort({ order: 1 }).lean()
  
  // Serialize chapters for client components
  const chapters = rawChapters.map((ch: any) => ({
    ...ch,
    _id: ch._id.toString(),
    topics: ch.topics.map((t: any) => ({
      ...t,
      _id: t._id ? t._id.toString() : undefined,
      priority: t.priority || "Medium" // Ensure priority is set
    }))
  }))

  return (
    <div className="flex flex-col min-h-full bg-background">
      {/* Header */}
      <div className={`p-6 pb-12 relative overflow-hidden`}>
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10 max-w-5xl mx-auto">
          <Link href="/subjects" className="inline-flex items-center text-white/80 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Subjects
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className={`${subject.color  } h-16 w-16 rounded-xl backdrop-blur-sm flex items-center justify-center text-white`}>
                <BookOpen className={` h-8 w-8`} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">{subject.name}</h1>
                <div className="flex gap-2">
                   <Badge className="bg-white/20 hover:bg-white/30 text-white border-none">
                     {subject.completedChapters} / {subject.chapters} Chapters
                   </Badge>
                   <Badge className="bg-white/20 hover:bg-white/30 text-white border-none">
                     {subject.progress}% Complete
                   </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 -mt-8 relative z-20 px-4 pb-12">
        <div className="max-w-5xl mx-auto space-y-6">
          
          {/* Progress Card */}
          {/* <Card className="shadow-lg border-none">
            <CardContent className="p-6">
              <div className="mb-2 flex justify-between text-sm font-medium">
                <span>Overall Progress</span>
                <span>{subject.progress}%</span>
              </div>
              <Progress value={subject.progress} className="h-2" />
            </CardContent>
          </Card> */}

          {/* Chapters List */}
          <div className="grid gap-6 md:grid-cols-[1fr_300px  ]">
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Course Content</h2>
              
              {chapters.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    No chapters available for this course yet.
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {chapters.map((chapter: any, index: number) => (
                    <Card key={chapter._id} className="overflow-hidden">
                      <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value={chapter._id.toString()} className="border-none">
                          <AccordionTrigger className="px-6 py-4 hover:bg-muted/50 hover:no-underline">
                            <div className="flex items-center gap-4 text-left">
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm shrink-0">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <h3 className="font-semibold text-base">{chapter.title}</h3>
                                <p className="text-sm text-muted-foreground font-normal">
                                  {chapter.topics.length} topics • Priority: {chapter.priority || "Medium"}
                                </p>
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="p-0">
                             <div className="pt-4 space-y-4 pl-12 border-l-2 border-muted ml-4">
                                {chapter.topics.map((topic: any, tIndex: number) => {
                                  const isCompleted = subject.completedTopics.includes(topic.title); // Check by Title
                                  // We will create a server action that takes the Subject ID and Topic TITLE
                                  const completeTopicAction = completeTopic.bind(null, subject._id.toString(), topic.title);

                                  return (
                                    <div key={tIndex} className="relative group p-4 border rounded-lg bg-card transition-colors hover:bg-muted/30">
                                      <h4 className="text-base font-semibold mb-2 flex items-center gap-2">
                                        {isCompleted ? <CheckCircle className="h-5 w-5 text-green-500" /> : <PlayCircle className="h-5 w-5 text-primary" />}
                                        {topic.title}
                                        <Badge variant="outline" className="text-[10px] h-5 px-1.5 ml-auto">
                                          {topic.priority || "Medium"}
                                        </Badge>
                                      </h4>
                                      <p className="text-sm text-muted-foreground whitespace-pre-wrap mb-4">
                                        {topic.content || "No explanation provided."}
                                      </p>
                                      {!isCompleted && (
                                        <form action={completeTopicAction}>
                                          <Button type="submit" size="sm" className="w-full">Mark as Complete</Button>
                                        </form>
                                      )}
                                      {isCompleted && (
                                        <Button size="sm" variant="outline" className="w-full" disabled>Completed</Button>
                                      )}
                                    </div>
                                  )
                                })}
                             </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar (Optional Stats or Info) */}
            {/* <div className="space-y-6">
               <Card>
                 <CardHeader>
                   <CardTitle className="text-lg">About</CardTitle>
                 </CardHeader>
                 <CardContent className="text-sm text-muted-foreground">
                   {course.description || "Master this subject by completing all chapters and topics."}
                 </CardContent>
               </Card>
            </div> */}
          </div>

        </div>
      </div>
    </div>
  )
}
