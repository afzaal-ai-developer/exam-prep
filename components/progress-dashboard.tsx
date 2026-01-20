"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, Trophy, Target, Calendar, Download, Filter, Calculator, CheckCircle2, Flame, Atom, } from "lucide-react"
import { AppHeader } from "@/components/app-header"

const dailyData = [
  { day: "Mon", score: 62 },
  { day: "Tue", score: 75 },
  { day: "Wed", score: 73 },
  { day: "Thu", score: 78 },
  { day: "Fri", score: 82 },
  { day: "Sat", score: 75 },
  { day: "Sun", score: 80 }
]
const weeklyData = [
  { week: "week1", score: 63 },
  { week: "week2", score: 75 },
  { week: "week3", score: 68 },
  { week: "week4", score: 80 }
];
const monthlyData = [
  { month: "Jan", score: 65 },
  { month: "Feb", score: 68 },
  { month: "Mar", score: 65 },
  { month: "Apr", score: 73 },
  { month: "May", score: 87 },
  { month: "Jun", score: 74 },
  { month: "Jul", score: 82 },
  { month: "Aug", score: 78 },
  { month: "Sep", score: 95 },
  { month: "Oct", score: 72 },
  { month: "Nov", score: 75 },
  { month: "Dec", score: 78 }
]

const subjectScores = [
  { subject: "Physics", score: 82, tests: 8 },
  { subject: "Chemistry", score: 75, tests: 7 },
  { subject: "Math", score: 88, tests: 10 },
  { subject: "Biology", score: 68, tests: 6 },
  { subject: "English", score: 72, tests: 5 },
]

const studyTimeData = [
  { name: "Physics", value: 25, color: "#3b82f6" },
  { name: "Chemistry", value: 20, color: "#10b981" },
  { name: "Math", value: 30, color: "#f59e0b" },
  { name: "Biology", value: 15, color: "#ef4444" },
  { name: "English", value: 10, color: "#8b5cf6" },
]

const dailyActivity = [
  { day: "Mon", hours: 3.5 },
  { day: "Tue", hours: 4.2 },
  { day: "Wed", hours: 2.8 },
  { day: "Thu", hours: 5.1 },
  { day: "Fri", hours: 4.5 },
  { day: "Sat", hours: 6.2 },
  { day: "Sun", hours: 3.8 },
]

export function ProgressDashboard() {
  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header with mobile nav */}
      <div className="flex flex-col gap-4">
        <AppHeader title="Progress & Analytics" subtitle="Track your learning journey" showSearch={false} />
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="gap-2 bg-transparent text-xs sm:text-sm">
            <Filter className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Filter
          </Button>
          <Button variant="outline" size="sm" className="gap-2 bg-transparent text-xs sm:text-sm">
            <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Overview Stats - 2 cols on mobile */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="border-border">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="rounded-lg sm:rounded-xl bg-emerald-100 p-2 sm:p-3 shrink-0">
                <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] sm:text-sm text-muted-foreground truncate">Avg. Score</p>
                <p className="text-lg sm:text-2xl font-bold text-foreground">78%</p>
                <p className="text-[10px] sm:text-xs text-emerald-600 hidden sm:block">+8% from last month</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="rounded-lg sm:rounded-xl bg-blue-100 p-2 sm:p-3 shrink-0">
                <Trophy className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] sm:text-sm text-muted-foreground truncate">Passed</p>
                <p className="text-lg sm:text-2xl font-bold text-foreground">32/36</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground hidden sm:block">89% pass rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="rounded-lg sm:rounded-xl bg-amber-100 p-2 sm:p-3 shrink-0">
                <Target className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] sm:text-sm text-muted-foreground truncate">Goals</p>
                <p className="text-lg sm:text-2xl font-bold text-foreground">12/15</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground hidden sm:block">3 remaining</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="rounded-lg sm:rounded-xl bg-purple-100 p-2 sm:p-3 shrink-0">
                <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] sm:text-sm text-muted-foreground truncate">Streak</p>
                <p className="text-lg sm:text-2xl font-bold text-foreground">14 Days</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground hidden sm:block">Personal best!</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts - stack on mobile */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Performance Over Time */}
        <Card className="border-border lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm sm:text-base font-semibold">Performance Trend</CardTitle>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            <Tabs defaultValue="monthly">
              <TabsList className="mb-4">
                <TabsTrigger value="daily" className="text-xs sm:text-sm cursor-pointer">
                  Daily
                </TabsTrigger>
                <TabsTrigger value="weekly" className="text-xs sm:text-sm cursor-pointer">
                  Weekly
                </TabsTrigger>
                <TabsTrigger value="monthly" className="text-xs sm:text-sm cursor-pointer">
                  Monthly
                </TabsTrigger>
              </TabsList>
              <TabsContent value="daily">
                <div className="h-[200px] sm:h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyData}>
                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                        domain={[50, 100]}
                        width={30}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="var(--primary)"
                        strokeWidth={2}
                        dot={{ fill: "var(--primary)", strokeWidth: 2, r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>
              <TabsContent value="weekly">
                <div className="h-[200px] sm:h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeklyData}>
                      <XAxis
                        dataKey="week"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                        domain={[50, 100]}
                        width={30}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="var(--primary)"
                        strokeWidth={2}
                        dot={{ fill: "var(--primary)", strokeWidth: 2, r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>
              <TabsContent value="monthly">
                <div className="h-[200px] sm:h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyData}>
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                        domain={[50, 100]}
                        width={30}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="var(--primary)"
                        strokeWidth={2}
                        dot={{ fill: "var(--primary)", strokeWidth: 2, r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </TabsContent>

            </Tabs>
          </CardContent>
        </Card>

        {/* Study Time Distribution */}
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm sm:text-base font-semibold">Study Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[160px] sm:h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={studyTimeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {studyTimeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-1 sm:gap-2 mt-3 sm:mt-4">
              {studyTimeData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5 sm:gap-2">
                  <div 
                  className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full shrink-0" 
                  style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[10px] sm:text-xs text-muted-foreground truncate">
                    {item.name} ({item.value}%)
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subject Performance & Daily Activity */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        {/* Subject-wise Performance */}
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm sm:text-base font-semibold">Subject Performance</CardTitle>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            <div className="h-[200px] sm:h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectScores} layout="vertical">
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="subject"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    width={55}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="score" fill="var(--primary)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Daily Study Activity */}
        <Card className="border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm sm:text-base font-semibold">Study Hours (Week)</CardTitle>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            <div className="h-[200px] sm:h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyActivity}>
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    width={25}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="hours" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
