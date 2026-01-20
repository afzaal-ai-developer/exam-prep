"use client"

import { ChatInterface } from "@/components/chat-interface"

interface CourseChatWrapperProps {
  courseTitle: string
  chapters: any[]
  userName: string
  subjectTopics: any
  courseId: string
  courseContext: string
  completedTopics: string[]
}

export function CourseChatWrapper({
  courseTitle,
  chapters,
  userName,
  subjectTopics,
  courseId,
  courseContext,
  completedTopics
}: CourseChatWrapperProps) {
  return (
    <div className="flex flex-col min-h-full min-w-0">
        <ChatInterface 
          userName={userName} 
          enrolledSubjects={[courseTitle]} 
          subjectTopics={subjectTopics}
          courseId={courseId}
          courseContext={courseContext}
          chapters={chapters}
          initialCompletedTopics={completedTopics}
        />
    </div>
  )
}
