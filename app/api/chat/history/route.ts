import connectDB from "@/lib/mongodb"
import Message from "@/models/Message"
import ChatSession from "@/models/ChatSession"
import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const courseId = searchParams.get("courseId")
  const topicTitle = searchParams.get("topicTitle")

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  await connectDB()

  if (!courseId || !topicTitle) {
      return new NextResponse("Missing params", { status: 400 })
  }

  // Find the session
  const session = await ChatSession.findOne({
      userId: user.id,
      courseId,
      title: topicTitle
  }).sort({ updatedAt: -1 }) // Get latest if duplicates exist

  if (!session) {
      return NextResponse.json({ messages: [], sessionId: null })
  }

  // Fetch messages
  const messages = await Message.find({ sessionId: session._id }).sort({ createdAt: 1 })

  return NextResponse.json({ 
      sessionId: session._id,
      messages: messages.map(m => ({
          role: m.role,
          content: m.content,
          id: m._id
      }))
  })
}
