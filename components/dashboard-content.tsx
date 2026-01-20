import { StatsCards } from "@/components/stats-cards"
import { QuickChat } from "@/components/quick-chat"
import { ProgressChart } from "@/components/progress-chart"
import { RecentTests } from "@/components/recent-tests"
import { SubjectProgress } from "@/components/subject-progress"
import { UpcomingSchedule } from "@/components/upcoming-schedule"
import { AppHeader } from "@/components/app-header"
import { AchievementCard } from "./AchievementCard"

interface DashboardContentProps {
  userName: string
  overallProgress: number
  totalChaptersDone: number
  totalChaptersAllSubjects: number
  studyHoursThisWeek: number
  recentTests: any[]
  totalTestsCompleted: number
  testsThisMonth: number
  upcomingEvents: any[]
  subjects: any[]
  weeklyPerformance: any[]
  monthlyPerformance: any[]
  yearlyPerformance: any[]
}

export function DashboardContent({ 
  userName,
  overallProgress, 
  totalChaptersDone, 
  totalChaptersAllSubjects,
  studyHoursThisWeek,
  recentTests,
  totalTestsCompleted,
  testsThisMonth,
  upcomingEvents,
  subjects,
  weeklyPerformance,
  monthlyPerformance,
  yearlyPerformance
}: DashboardContentProps) {
  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <AppHeader title={`Welcome back, ${userName}!`} subtitle="Track your progress and continue learning" />

      {/* Stats Cards */}
      <StatsCards 
        overallProgress={overallProgress}
        totalChaptersDone={totalChaptersDone}
        totalChaptersAllSubjects={totalChaptersAllSubjects}
        studyHoursThisWeek={studyHoursThisWeek}
        totalTestsCompleted={totalTestsCompleted}
        testsThisMonth={testsThisMonth}
      />

      {/* Main Grid */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          <ProgressChart 
            weeklyData={weeklyPerformance} 
            monthlyData={monthlyPerformance} 
            yearlyData={yearlyPerformance} 
          />
          <RecentTests tests={recentTests} />
          <AchievementCard />
        </div>

        {/* Right Column - 1/3 width */}
        <div className="space-y-4 sm:space-y-6">
          <QuickChat />
          <SubjectProgress subjects={subjects} />
          <UpcomingSchedule events={upcomingEvents} />
        </div>
      </div>
    </div>
  )
}


