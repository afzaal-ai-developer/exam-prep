"use client"

import { useStudyTracker } from "@/hooks/use-study-tracker"

export function StudyTrackerWrapper() {
  useStudyTracker()
  return null // This component doesn't render anything, it just provides the hook functionality
}
