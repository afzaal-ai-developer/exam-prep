import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PlusCircle, FileText } from "lucide-react"
import connectDB from "@/lib/mongodb"
import Test from "@/models/Test"
import Course from "@/models/Course"
import Chapter from "@/models/Chapter"

export default async function AdminTestsPage() {
  await connectDB()
  
  // Ensure models are registered
  // accessing them purely to ensure mongoose knows about them before population
  console.log(Course.modelName)
  console.log(Chapter.modelName)

  const tests = await Test.find({})
    .populate("courseId", "title")
    .populate("chapterId", "title")
    .sort({ createdAt: -1 })

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Tests</h1>
        <Link href="/admin/tests/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Test
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tests.length === 0 ? (
          <div className="col-span-full text-center p-10 border rounded-lg border-dashed text-muted-foreground">
            No tests found. Create your first one!
          </div>
        ) : (
          tests.map((test) => (
            <Link key={test._id} href={`/admin/tests/${test._id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium truncate pr-2">
                    {test.title}
                  </CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-sm font-semibold mb-1">
                     {test.courseId?.title || "Unknown Course"}
                  </div>
                   <div className="text-xs text-muted-foreground mb-2">
                     {test.chapterId?.title || "Unknown Chapter"}
                  </div>
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span className={`px-2 py-0.5 rounded-full bg-secondary`}>
                      {test.priority} Priority
                    </span>
                    <span>{test.mcqs?.length || 0} MCQs</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
