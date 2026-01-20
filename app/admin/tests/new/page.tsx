import connectDB from "@/lib/mongodb"
import Course from "@/models/Course"
import CreateTestForm from "@/components/admin/create-test-form"

export default async function NewTestPage() {
  await connectDB()
  const courses = await Course.find({}).select("title _id").sort({ title: 1 })

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Create New Test</h1>
        <p className="text-muted-foreground">
          Add a new MCQ test for a specific book chapter.
        </p>
      </div>
      
      <CreateTestForm courses={JSON.parse(JSON.stringify(courses))} />
    </div>
  )
}
