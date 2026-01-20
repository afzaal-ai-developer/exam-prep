import connectDB from "@/lib/mongodb"
import Test from "@/models/Test"
import { TestPlayer } from "@/components/test-player"
import { notFound } from "next/navigation"
import mongoose from "mongoose"

interface TestPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function TestPage(props: TestPageProps) {
  // Await params for Next.js 15+ support
  const params = await props.params;
  const { id } = params;

  if (!mongoose.isValidObjectId(id)) {
    return notFound()
  }

  await connectDB()
  
  try {
    const test = await Test.findById(id).lean()
    
    if (!test) {
      return notFound()
    }

    // Transform for client
    const questions = test.mcqs.map((mcq: any) => ({
      _id: mcq._id?.toString(),
      question: mcq.question,
      options: mcq.options,
      correctOption: mcq.correctOption,
    }))

    return (
      <div className="container py-6">
        <TestPlayer 
          testId={test._id.toString()}
          title={test.title} 
          questions={questions}
        />
      </div>
    )
  } catch (error) {
    console.error("Error loading test:", error)
    return notFound()
  }
}