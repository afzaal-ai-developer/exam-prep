import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, BookOpen, GraduationCap } from "lucide-react"

interface AdminDashboardContentProps {
  totalUsers: number
  totalCourses: number
  courseEnrollments: Array<{
    _id: string
    title: string
    enrollmentCount: number
  }>
}

export function AdminDashboardContent({ totalUsers, totalCourses, courseEnrollments }: AdminDashboardContentProps) {
  return (
    <div className="p-4 sm:p-6 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Registered Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">Total student accounts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Courses Offered</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground">Books available for enrollment</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Enrollment Breakdown by Course</CardTitle>
        </CardHeader>
        <CardContent>
          {courseEnrollments.length === 0 ? (
            <div className="text-muted-foreground text-center py-8">No enrollments yet.</div>
          ) : (
            <div className="space-y-4">
              {courseEnrollments.map((course) => (
                <div key={course._id} className="flex items-center justify-between pb-2 border-b last:border-b-0">
                  <div className="flex items-center gap-3">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    <span className="font-medium">{course.title}</span>
                  </div>
                  <Badge variant="secondary" className="text-sm font-semibold">
                    {course.enrollmentCount} {course.enrollmentCount === 1 ? "Student" : "Students"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
