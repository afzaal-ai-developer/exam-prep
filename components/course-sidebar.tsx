"use client"

import { ScrollArea } from "@/components/ui/scroll-area"
import { BookOpen, Map } from "lucide-react"
import { cn } from "@/lib/utils"

interface Topic {
  title: string
}

interface Chapter {
  id: string
  title: string
  order: number
  topics: Topic[]
}

interface CourseSidebarProps {
  courseTitle: string
  chapters: Chapter[]
  className?: string
}

export function CourseSidebar({ courseTitle, chapters, className }: CourseSidebarProps) {
  return (
    <div className={cn("border-r border-border bg-card flex flex-col h-full transition-all duration-300 ease-in-out overflow-hidden", className)}>
      <div className="p-4 border-b border-border bg-muted/20 min-w-[16rem]">
        <h2 className="font-semibold text-sm flex items-center gap-2">
          <Map className="h-4 w-4" />
          Syllabus Map
        </h2>
        <p className="text-xs text-muted-foreground mt-1 truncate" title={courseTitle}>
          {courseTitle}
        </p>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 min-w-[16rem]">
          {chapters.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center">No chapters available</p>
          ) : (
            <div className="relative pl-2">
                {/* Main Vertical Spine */}
                <div className="absolute left-[11px] top-2 bottom-6 w-px bg-border" />
                
                {chapters.map((chapter) => (
                  <div key={chapter.id} className="relative pb-6 last:pb-0">
                    
                    <div className="flex items-start gap-3 relative">
                        {/* Chapter Node */}
                        <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary bg-primary text-[10px] font-bold text-primary-foreground shadow-sm">
                            {chapter.order}
                        </div>
                        
                        <div className="pt-0.5">
                            <h3 className="font-medium text-sm text-foreground leading-tight">
                              {chapter.title}
                            </h3>

                            {/* Topics Tree */}
                            {chapter.topics && chapter.topics.length > 0 && (
                              <div className="mt-2 relative">
                                  {/* Topic Vertical Spine */}
                                  <div className="absolute left-[-17px] top-[-8px] bottom-3 w-px bg-border" />

                                  <div className="space-y-3">
                                    {chapter.topics.map((topic, i) => (
                                      <div key={i} className="relative flex items-start">
                                        {/* Connector Line */}
                                        <div className="absolute left-[-17px] top-[9px] w-[14px] h-px bg-border" />
                                        
                                        {/* Topic Dot */}
                                        <div className="mt-[7px] h-1.5 w-1.5 rounded-full bg-muted-foreground shrink-0" />
                                        
                                        <span className="ml-2 text-xs text-muted-foreground leading-tight">
                                          {topic.title}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                              </div>
                            )}
                        </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
