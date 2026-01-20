"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BookOpen, ChevronRight, Play, CheckCircle } from "lucide-react"
import { AppHeader } from "@/components/app-header"
import Link from "next/link"

// Define the shape of the data coming from the DB
interface SubjectData {
  _id: string
  name: string
  progress: number
  chapters: number
  completedChapters: number
  topics: string[]
  color: string
  lightColor: string
  textColor: string
}

export interface ContinueLearningItem {
  subject: string
  topic: string // Changed from 'chapter' to 'topic' to match prompt's logic better, but 'chapter' in UI is fine
  time: string
  color: string
  href: string
}

interface SubjectsContentProps {
  userSubjects: SubjectData[]
  continueLearningItems: ContinueLearningItem[]
}

export function SubjectsContent({ userSubjects, continueLearningItems }: SubjectsContentProps) {
  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header with mobile nav */}
      <AppHeader
        title="Subjects"
        subtitle="Your enrolled courses and progress"
        showSearch={false}
      />

      {/* Recently Studied */}
      {continueLearningItems.length > 0 && (
        <Card className="border-border">
          <CardContent className="p-3 sm:p-4">
            <h3 className="font-semibold text-foreground mb-3 text-sm sm:text-base">Continue Learning</h3>
            <div className="grid gap-2 sm:gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {continueLearningItems.map((item, index) => (
                <Link
                  key={index}
                  href={item.href}
                  className="flex items-center gap-2 sm:gap-3 rounded-lg border border-border p-2.5 sm:p-3 text-left transition-colors hover:bg-muted group"
                >
                  <div className={`flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg ${item.color.replace('bg-', 'bg-').replace('500', '500/10')} shrink-0`}>
                    <Play className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${item.color.replace('bg-', 'text-')}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-foreground truncate">{item.topic}</p>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">
                      {item.subject} · {item.time}
                    </p>
                  </div>
                  <Badge variant="secondary" className="flex text-[10px] h-5 px-1.5 shrink-0 bg-primary/10 text-primary hover:bg-primary/20">
                    Learn now
                  </Badge>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subjects Grid - responsive columns */}
      {userSubjects.length === 0 ? (
        <div className="text-center py-12 space-y-4">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <BookOpen className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold">No courses enrolled yet</h3>
          <p className="text-muted-foreground max-w-sm mx-auto">
            Browse our catalog to find subjects that interest you and start learning today.
          </p>
          <Link href="/enroll">
            <Button>Browse Courses</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {userSubjects.map((subject) => (
            <Link key={subject._id} href={`/subjects/${subject._id}`}>
              <Card className="border-border hover:shadow-md transition-shadow cursor-pointer group h-full">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex items-start justify-between mb-3 sm:mb-4">
                    <div className={`rounded-xl p-2.5 sm:p-3 ${subject.lightColor || 'bg-primary/10'}`}>
                      {/* Using a generic icon for now as dynamic icon mapping requires more setup */}
                      <BookOpen className={`h-5 w-5 sm:h-6 sm:w-6 ${subject.textColor || 'text-primary'}`} />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1">{subject.name}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                    {subject.completedChapters}/{subject.chapters} chapters completed
                  </p>

                  <div className="space-y-2 mb-3 sm:mb-4">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium text-foreground">{subject.progress}%</span>
                    </div>
                    <div className="h-1.5 sm:h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full ${subject.color || 'bg-primary'} transition-all`}
                        style={{ width: `${subject.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 sm:gap-1.5">
                    {subject.topics.slice(0, 3).map((topic) => (
                      <Badge key={topic} variant="secondary" className="text-[10px] sm:text-xs">
                        {topic}
                      </Badge>
                    ))}
                    {subject.topics.length > 3 && (
                      <Badge variant="outline" className="text-[10px] sm:text-xs">
                        +{subject.topics.length - 3} more
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Study Tips */}
      <Card className="border-border bg-primary/5">
        <CardContent className="p-3 sm:p-4">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-primary/10 shrink-0">
              <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-1 text-sm sm:text-base">Study Tip</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Keep up the momentum! Regular practice is key to mastering these subjects.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
