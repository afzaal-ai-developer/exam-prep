"use client"

import Link from "next/link"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Search, Play, Clock, FileText, CheckCircle2, XCircle, ChevronRight, Filter } from "lucide-react"
import { AppHeader } from "@/components/app-header"

const subjectColors: Record<string, string> = {
  Physics: "bg-blue-100 text-blue-700",
  Chemistry: "bg-emerald-100 text-emerald-700",
  Mathematics: "bg-amber-100 text-amber-700",
  Biology: "bg-rose-100 text-rose-700",
}

interface TestsContentProps {
  initialAvailableTests?: any[]
  completedTests?: any[]
  stats?: {
    totalTests: number
    passed: number
    avgScore: number
    bestScore: number
  }
}

export function TestsContent({ 
  initialAvailableTests = [], 
  completedTests = [],
  stats = { totalTests: 0, passed: 0, avgScore: 0, bestScore: 0 }
}: TestsContentProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const availableTests = initialAvailableTests.length > 0 ? initialAvailableTests : [] 

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header with mobile nav */}
      <div className="flex flex-col gap-4">
        <AppHeader title="Tests" subtitle="Practice tests based on Punjab Board syllabus" showSearch={false} />
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search tests..."
              className="w-full pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0 bg-transparent">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <p className="text-2xl sm:text-3xl font-bold text-foreground">{stats.totalTests}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Total Tests</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <p className="text-2xl sm:text-3xl font-bold text-emerald-600">{stats.passed}</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Passed</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <p className="text-2xl sm:text-3xl font-bold text-foreground">{stats.avgScore}%</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Avg Score</p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <p className="text-2xl sm:text-3xl font-bold text-foreground">{stats.bestScore}%</p>
            <p className="text-xs sm:text-sm text-muted-foreground">Best Score</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="available" className="space-y-4">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="available" className="flex-1 sm:flex-none text-xs sm:text-sm">
            Available ({availableTests.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="flex-1 sm:flex-none text-xs sm:text-sm">
            Completed ({completedTests.length})
          </TabsTrigger>
          <TabsTrigger value="scheduled" className="flex-1 sm:flex-none text-xs sm:text-sm">
            Scheduled
          </TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="space-y-3 sm:space-y-4">
          <div className="grid gap-3 sm:gap-4 grid-cols-1 md:grid-cols-2">
            {availableTests.length === 0 ? (
              <div className="col-span-full text-center py-10 text-muted-foreground">
                No new tests available at the moment.
              </div>
            ) : (
              availableTests.map((test) => (
                <Card key={test.id} className="border-border hover:shadow-md transition-shadow">
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex items-start justify-between mb-2 sm:mb-3">
                      <Badge className={`${subjectColors[test.subject] || "bg-slate-100 text-slate-700"} text-xs`}>{test.subject}</Badge>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          test.difficulty === "Hard"
                            ? "border-rose-200 text-rose-700"
                            : test.difficulty === "Medium"
                              ? "border-amber-200 text-amber-700"
                              : "border-emerald-200 text-emerald-700"
                        }`}
                      >
                        {test.difficulty}
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-foreground mb-2 text-sm sm:text-base">{test.topic}</h3>
                    <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                      <span className="flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        {test.questions} Qs
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        {test.duration}
                      </span>
                    </div>
                    <Link href={`/tests/${test.id}`} className="w-full block">
                      <Button className="w-full gap-2 text-sm">
                        <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        Start Test
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <Card className="border-border">
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {completedTests.length === 0 ? (
                   <div className="p-6 text-center text-muted-foreground">
                     You haven't completed any tests yet.
                   </div>
                ) : (
                  completedTests.map((test) => (
                    <div
                      key={test.id}
                      className="flex items-center gap-2 sm:gap-4 p-3 sm:p-4 hover:bg-muted/50 transition-colors"
                    >
                      <div
                        className={`flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full shrink-0 ${
                          test.status === "passed" ? "bg-emerald-100" : "bg-rose-100"
                        }`}
                      >
                        {test.status === "passed" ? (
                          <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 sm:h-5 sm:w-5 text-rose-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-medium text-foreground text-xs sm:text-sm">{test.topic}</p>
                          <Badge className={`${subjectColors[test.subject]} text-[10px] sm:text-xs`} variant="secondary">
                            {test.subject}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-sm text-muted-foreground">
                          <span>{test.date}</span>
                          {/* <span className="hidden sm:inline">Time: {test.timeTaken}</span> */}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <p
                            className={`text-lg sm:text-xl font-bold ${
                              test.status === "passed" ? "text-emerald-600" : "text-rose-600"
                            }`}
                          >
                            {test.score}%
                          </p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">
                            {test.correctAnswers}/{test.totalQuestions}
                          </p>
                        </div>
                        <Link href={`/tests/${test.testId}`}>
                           <Button size="sm" variant="outline">Retake</Button>
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scheduled">
          <Card className="border-border">
            <CardContent className="p-6 sm:p-8 text-center">
              <div className="mx-auto mb-4 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-muted">
                <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground mb-1 text-sm sm:text-base">No Scheduled Tests</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mb-4">
                You don't have any upcoming scheduled tests
              </p>
              <Button>Schedule a Test</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}