import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import Course from "@/models/Course"
import Chapter from "@/models/Chapter"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { VoiceAgentInterface } from "@/components/voice-agent-interface"

interface PageProps {
  params: Promise<{ courseId: string }>
}

export default async function VoiceAgentSessionPage({ params }: PageProps) {
  const { courseId } = await params
  
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  await connectDB()

  // 1. Fetch the requested course
  let course;
  try {
    course = await Course.findById(courseId).lean()
  } catch (e) {
    return notFound()
  }

  if (!course) {
    return notFound()
  }

  // 2. Verify Enrollment
  const enrollment = await Subject.findOne({ 
    userId: user.id, 
    name: course.title 
  }).lean()

  if (!enrollment) {
    redirect("/voice-agent")
  }

  // 3. Fetch Syllabus (Chapters & Topics)
  const chapters = await Chapter.find({ courseId: course._id }).sort({ order: 1 }).lean()

  let syllabusContext = ""
  if (chapters.length > 0) {
    syllabusContext = "\n\nSyllabus / Course Content:\n"
    chapters.forEach((ch: any, index: number) => {
      syllabusContext += `Chapter ${index + 1}: ${ch.title}\n`
      if (ch.topics && ch.topics.length > 0) {
        ch.topics.forEach((t: any) => {
           syllabusContext += `  - ${t.title}: ${t.content || "No detailed content provided."}\n`
        })
      }
    })
  }

  const systemInstruction = `You are an expert bilingual AI assistant, fluent in both English and Urdu. Your primary directive is to respond to the user in the language they primarily use.
1. If the user speaks in English, you must respond in English.
2. If the user speaks in Urdu, you must respond in Urdu using the standard Perso-Arabic script. Do not use the Roman alphabet for your Urdu responses.
3. If the user mixes English and Urdu, your response must be in Urdu, also using the Perso-Arabic script.
Always maintain a helpful and friendly conversational tone.
You are acting as a tutor for the course: "${course.title}". 
Your goal is to help the student understand concepts related to this subject. 
Answer questions clearly and concisely. 
If asked about off-topic things, politely steer the conversation back to ${course.title}.
Class Level: ${course.classLevel || "General"}
${syllabusContext}`

  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || ""

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center">
          <Link href={`/chat/${courseId}`}>
            <Button variant="ghost" size="icon" className="mr-2">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex flex-col">
              <h1 className="text-lg font-semibold flex items-center gap-2">
                  {course.title} 
                  <span className="text-xs font-normal text-muted-foreground px-2 py-0.5 rounded-full bg-muted">AI Tutor</span>
              </h1>
          </div>
        </div>
      </header>
      
      <main className="flex-1 overflow-hidden relative">
        <VoiceAgentInterface 
            apiKey={apiKey}
            systemInstruction={systemInstruction}
            courseTitle={course.title}
        />
      </main>
    </div>
  )
}