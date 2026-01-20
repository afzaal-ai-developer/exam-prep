import { AdminDashboardContent } from "@/components/admin-dashboard-content"
import connectDB from "@/lib/mongodb"
import Course from "@/models/Course"
import Subject from "@/models/Subject"
import { createClient } from "@/lib/supabase/server"

export default async function AdminHomePage() {
  await connectDB()
  const supabase = await createClient()

  // 1. Get total registered users (functionality removed per user request)
  const totalUsers = 0; // Set to 0 as Supabase user listing functionality is removed


  // 2. Get total courses offered from MongoDB
  const totalCourses = await Course.countDocuments({ isPublished: true })

  // 3. Get enrollment breakdown for each course
  const rawEnrollments = await Subject.aggregate([
    {
      $group: {
        _id: "$name", // Group by course title (which is Subject.name)
        enrollmentCount: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "courses", // The collection name for Course model
        localField: "_id",
        foreignField: "title",
        as: "courseDetails",
      },
    },
    {
      $unwind: { path: "$courseDetails", preserveNullAndEmptyArrays: true },
    },
    {
      $project: {
        _id: "$courseDetails._id",
        title: "$_id",
        enrollmentCount: 1,
      },
    },
    {
      $sort: { enrollmentCount: -1 },
    },
  ])

  // Filter out enrollments for courses that might have been deleted or not found
  const courseEnrollments = rawEnrollments.filter(e => e._id)


  return (
    <AdminDashboardContent
      totalUsers={totalUsers}
      totalCourses={totalCourses}
      courseEnrollments={courseEnrollments}
    />
  )
}
