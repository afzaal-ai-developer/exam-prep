"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar as CalendarIcon, Clock, BookOpen, FileText, Video, ChevronLeft, ChevronRight, Bell } from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { AddEventDialog } from "@/components/add-event-dialog"
import { EditEventDialog } from "@/components/edit-event-dialog"
import { format, isSameDay, addDays, startOfWeek, addWeeks, isSameMonth } from "date-fns"

interface SchedulePageProps {
  initialEvents: any[]
  courses: any[]
}

export function ScheduleContent({ initialEvents, courses }: SchedulePageProps) {
  const [mounted, setMounted] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())

  // Hydration fix
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null 
  }
  
  // Helper to filter events
  const getEventsForDate = (date: Date) => {
    return initialEvents.filter(event => isSameDay(new Date(event.startTime), date))
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "class":
        return <Video className="h-4 w-4" />
      case "test":
      case "exam":
        return <FileText className="h-4 w-4" />
      case "study":
        return <BookOpen className="h-4 w-4" />
      case "viva":
        return <BookOpen className="h-4 w-4" />
      default:
        return <CalendarIcon className="h-4 w-4" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "class":
        return "bg-blue-500/10 text-blue-600 border-blue-500/20"
      case "test":
      case "exam":
        return "bg-red-500/10 text-red-600 border-red-500/20"
      case "study":
        return "bg-green-500/10 text-green-600 border-green-500/20"
      case "viva":
        return "bg-purple-500/10 text-purple-600 border-purple-500/20"
      default:
        return "bg-gray-500/10 text-gray-600 border-gray-500/20"
    }
  }

  // Calendar logic
  const getDaysInMonth = () => {
    const year = selectedDate.getFullYear()
    const month = selectedDate.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    return { firstDay, daysInMonth }
  }

  const { firstDay, daysInMonth } = getDaysInMonth()
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const nextMonth = () => {
      setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1))
  }

  const prevMonth = () => {
      setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1))
  }

  // upcoming exams
  const upcomingExams = initialEvents
    .filter(e => (e.type === 'exam' || e.type === 'test') && new Date(e.startTime) >= new Date())
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 4)

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="mb-6 sm:mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <AppHeader title="Schedule" subtitle="Manage your study timetable" showSearch={false} />
            <AddEventDialog courses={courses} />
          </div>

          <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
            {/* Calendar */}
            <Card className="lg:col-span-1">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm sm:text-base">
                    {selectedDate.toLocaleString("default", { month: "long", year: "numeric" })}
                  </CardTitle>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8" onClick={prevMonth}>
                      <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8" onClick={nextMonth}>
                      <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] sm:text-xs">
                  {weekDays.map((day) => (
                    <div key={day} className="py-1.5 sm:py-2 font-medium text-muted-foreground">
                      {day}
                    </div>
                  ))}
                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`empty-${i}`} className="py-1.5 sm:py-2" />
                  ))}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1
                    const date = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day)
                    const isToday = isSameDay(date, new Date())
                    const isSelected = isSameDay(date, selectedDate)
                    
                    const hasEvent = initialEvents.some(e => isSameDay(new Date(e.startTime), date))
                    
                    return (
                      <button
                        key={day}
                        onClick={() => setSelectedDate(date)}
                        className={`relative py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm transition-colors ${
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : isToday
                              ? "bg-primary/10 text-primary font-semibold"
                              : "hover:bg-accent"
                        }`}
                      >
                        {day}
                        {hasEvent && !isSelected && (
                          <span className="absolute bottom-0.5 sm:bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Schedule List */}
            <Card className="lg:col-span-2">
              <CardHeader className="p-3 sm:p-6">
                <Tabs defaultValue="selected" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="selected" className="text-xs sm:text-sm">
                      {format(selectedDate, "MMM dd")}
                    </TabsTrigger>
                    <TabsTrigger value="all" className="text-xs sm:text-sm">
                      All Upcoming
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="selected" className="mt-3 sm:mt-4 space-y-2 sm:space-y-3">
                    {getEventsForDate(selectedDate).length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">No events for this day.</div>
                    ) : (
                        getEventsForDate(selectedDate).map((item) => (
                        <div
                          key={item._id}
                          className="flex items-start gap-2 sm:gap-4 rounded-lg border border-border p-2.5 sm:p-4 transition-colors hover:bg-accent/50"
                        >
                          <div className={`rounded-lg p-1.5 sm:p-2 ${getTypeColor(item.type)} shrink-0`}>
                            {getTypeIcon(item.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-medium text-foreground text-xs sm:text-sm">
                                  {item.title} 
                                  {item.priority && (
                                    <Badge variant="outline" className={`ml-2 text-[10px] h-4 px-1.5 ${
                                      item.priority === 'High' ? 'border-red-200 text-red-700 bg-red-50' : 
                                      item.priority === 'Medium' ? 'border-amber-200 text-amber-700 bg-amber-50' : 
                                      'border-emerald-200 text-emerald-700 bg-emerald-50'
                                    }`}>
                                      {item.priority}
                                    </Badge>
                                  )}
                                </h4>
                                <p className="text-[10px] sm:text-sm text-muted-foreground">
                                    {item.subject} {item.subtype && `• ${item.subtype}`}
                                </p>
                                {item.chapters && item.chapters.length > 0 && (
                                  <p className="text-[10px] text-muted-foreground mt-0.5">
                                    Chapters: {item.chapters.join(", ")}
                                  </p>
                                )}
                              </div>
                              <Badge variant="outline" className="shrink-0 capitalize text-[10px] sm:text-xs">
                                {item.type}
                              </Badge>
                            </div>
                            <div className="mt-1.5 sm:mt-2 flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-sm text-muted-foreground">
                              <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                              {format(new Date(item.startTime), "p")} - {format(new Date(item.endTime), "p")}
                            </div>
                          </div>
                          <EditEventDialog event={item} />
                        </div>
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="all" className="mt-3 sm:mt-4 space-y-2 sm:space-y-3">
                    {initialEvents
                        .filter(e => new Date(e.startTime) >= new Date())
                        .slice(0, 10)
                        .map((item) => (
                      <div
                        key={item._id}
                        className="flex items-start gap-2 sm:gap-4 rounded-lg border border-border p-2.5 sm:p-4 transition-colors hover:bg-accent/50"
                      >
                        <div className={`rounded-lg p-1.5 sm:p-2 ${getTypeColor(item.type)} shrink-0`}>
                          {getTypeIcon(item.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="font-medium text-foreground text-xs sm:text-sm">
                                {item.title}
                                {item.priority && (
                                    <Badge variant="outline" className={`ml-2 text-[10px] h-4 px-1.5 ${
                                      item.priority === 'High' ? 'border-red-200 text-red-700 bg-red-50' : 
                                      item.priority === 'Medium' ? 'border-amber-200 text-amber-700 bg-amber-50' : 
                                      'border-emerald-200 text-emerald-700 bg-emerald-50'
                                    }`}>
                                      {item.priority}
                                    </Badge>
                                  )}
                              </h4>
                              <p className="text-[10px] sm:text-sm text-muted-foreground">
                                {item.subject} {item.subtype && `• ${item.subtype}`}
                              </p>
                              {item.chapters && item.chapters.length > 0 && (
                                  <p className="text-[10px] text-muted-foreground mt-0.5">
                                    Chapters: {item.chapters.join(", ")}
                                  </p>
                                )}
                            </div>
                            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                              <span className="text-[10px] sm:text-xs text-muted-foreground">
                                {format(new Date(item.startTime), "MMM dd")}
                              </span>
                              <Badge
                                variant="outline"
                                className="capitalize text-[10px] sm:text-xs hidden sm:inline-flex"
                              >
                                {item.type}
                              </Badge>
                            </div>
                          </div>
                          <div className="mt-1.5 sm:mt-2 flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-sm text-muted-foreground">
                            <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            {format(new Date(item.startTime), "p")}
                          </div>
                        </div>
                        <EditEventDialog event={item} />
                      </div>
                    ))}
                  </TabsContent>
                </Tabs>
              </CardHeader>
            </Card>
          </div>

          {/* Upcoming Exams */}
          <Card className="mt-4 sm:mt-6">
            <CardHeader className="pb-2 sm:pb-4">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                <CardTitle className="text-sm sm:text-base">Upcoming Exams</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {upcomingExams.length === 0 ? (
                  <div className="text-sm text-muted-foreground">No upcoming exams scheduled.</div>
              ) : (
                  <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
                    {upcomingExams.map((exam, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 sm:gap-4 rounded-lg border border-border p-2.5 sm:p-4"
                      >
                        <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                          <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-medium text-foreground text-xs sm:text-sm">{exam.subject}</h4>
                          <p className="text-[10px] sm:text-sm text-muted-foreground">
                              {format(new Date(exam.startTime), "MMM dd")}
                          </p>
                          <Badge variant="secondary" className="mt-1 text-[10px] sm:text-xs">
                            {exam.subtype || exam.type}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
