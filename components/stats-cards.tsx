import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Clock, Target, Award, BookOpen } from "lucide-react"

interface StatsCardsProps {
  overallProgress: number
  totalChaptersDone: number
  totalChaptersAllSubjects: number
  studyHoursThisWeek: number
  totalTestsCompleted: number
  testsThisMonth: number
}

export function StatsCards({ 
  overallProgress, 
  totalChaptersDone, 
  totalChaptersAllSubjects, 
  studyHoursThisWeek,
  totalTestsCompleted,
  testsThisMonth
}: StatsCardsProps) {
  const chaptersDonePercentage = totalChaptersAllSubjects > 0 
    ? Math.round((totalChaptersDone / totalChaptersAllSubjects) * 100) 
    : 0;

  const stats = [
    {
      label: "Overall Progress",
      value: `${overallProgress}%`,
      change: "", 
      trend: "neutral", 
      icon: Target,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Study Hours",
      value: `${studyHoursThisWeek}h`,
      change: "This week",
      trend: "neutral",
      icon: Clock,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Tests Completed",
      value: totalTestsCompleted.toString(),
      change: `+${testsThisMonth} this month`,
      trend: testsThisMonth > 0 ? "up" : "neutral",
      icon: Award,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Chapters Done",
      value: `${totalChaptersDone}/${totalChaptersAllSubjects}`,
      change: `${chaptersDonePercentage}% complete`,
      trend: "neutral",
      icon: BookOpen,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-border">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <div className="flex items-center gap-1">
                  {stat.trend === "up" && <TrendingUp className="h-3 w-3 text-emerald-600" />}
                  {stat.trend === "down" && <TrendingDown className="h-3 w-3 text-destructive" />}
                  <span
                    className={`text-xs ${
                      stat.trend === "up"
                        ? "text-emerald-600"
                        : stat.trend === "down"
                          ? "text-destructive"
                          : "text-muted-foreground"
                    }`}
                  >
                    {stat.change}
                  </span>
                </div>
              </div>
              <div className={`rounded-lg p-2.5 ${stat.bg}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
