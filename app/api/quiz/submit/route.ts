import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import Subject from "@/models/Subject"
import { ObjectId } from "mongodb"

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { courseId, topicTitle, score, totalQuestions } = await req.json()

    if (!courseId || !topicTitle || score === undefined) {
      return new NextResponse("Missing params", { status: 400 })
    }

    await connectDB()

    // Find the Subject document
    // We assume we can find it by courseId (which maps to name in Subject) or we fetch Course to get name.
    // For simplicity, let's assume we fetch the Course first to get the name if needed, 
    // BUT our Subject model uses `name` not `courseId` directly. 
    // Let's rely on finding the subject that matches the user and likely name (we might need to fetch Course title first).
    const mongoose = require('mongoose');
    const course = await mongoose.model('Course').findById(courseId);
    if (!course) return new NextResponse("Course not found", { status: 404 });

    const subject = await Subject.findOne({ userId: user.id, name: course.title })

    if (!subject) {
      return new NextResponse("Subject not found", { status: 404 })
    }

    // Determine Tag
    const percentage = (score / totalQuestions) * 100
    let tag = "Weak"
    if (percentage >= 80) tag = "Extraordinary"
    else if (percentage >= 60) tag = "Excellent"
    else if (percentage >= 40) tag = "Medium"

    // Update Subject with Topic Result
    // Check if result exists, update it, or push new
    const existingResultIndex = subject.topicResults.findIndex((r: any) => r.topic === topicTitle)
    
    if (existingResultIndex > -1) {
      subject.topicResults[existingResultIndex] = {
        topic: topicTitle,
        score,
        total: totalQuestions,
        tag,
        date: new Date()
      }
    } else {
      subject.topicResults.push({
        topic: topicTitle,
        score,
        total: totalQuestions,
        tag,
        date: new Date()
      })
    }

    await subject.save()

    return NextResponse.json({ success: true, tag, percentage })
  } catch (error: any) {
    console.error("Quiz submit error:", error)
    return new NextResponse(JSON.stringify({ error: error.message }), { status: 500 })
  }
}
