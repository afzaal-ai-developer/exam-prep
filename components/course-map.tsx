"use client"

import { useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Check, Star, Lock, Play } from "lucide-react"

interface Topic {
  id: string
  title: string
  content?: string
}

interface Chapter {
  id: string
  title: string
  order: number
  topics: Topic[]
}

interface CourseMapProps {
  chapters: Chapter[]
  className?: string
  onTopicClick?: (title: string, content?: string, id?: string) => void
  disabled?: boolean
  completedTopics?: string[]
}

export function CourseMap({ chapters, className, onTopicClick, disabled, completedTopics = [] }: CourseMapProps) {
  const currentTopicRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Custom smooth scroll helper for specific duration
    const smoothScrollTo = (target: HTMLElement, duration: number) => {
      const parent = target.closest('main') || document.documentElement;
      if (!parent) return;

      const targetRect = target.getBoundingClientRect();
      const parentRect = parent.getBoundingClientRect();
      
      const relativeTop = targetRect.top - parentRect.top;
      const startPosition = parent.scrollTop;
      const targetPosition = startPosition + relativeTop - (parentRect.height / 2) + (targetRect.height / 2);
      const distance = targetPosition - startPosition;
      let startTime: number | null = null;

      const animation = (currentTime: number) => {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = ease(timeElapsed, startPosition, distance, duration);
        parent.scrollTo(0, run);
        if (timeElapsed < duration) requestAnimationFrame(animation);
      };

      // Quadratic easing function
      const ease = (t: number, b: number, c: number, d: number) => {
        t /= d / 2;
        if (t < 1) return (c / 2) * t * t + b;
        t--;
        return (-c / 2) * (t * (t - 2) - 1) + b;
      };

      requestAnimationFrame(animation);
    };

    // Scroll to the current topic on mount with 3s duration
    if (currentTopicRef.current) {
      // Delay slightly to ensure page layout is ready
      setTimeout(() => {
        if (currentTopicRef.current) {
          smoothScrollTo(currentTopicRef.current, 3000);
        }
      }, 500);
    }
  }, [])

  // Find the first uncompleted topic to mark as "Current"
  const allTopics = chapters.flatMap(ch => ch.topics)
  const nextTopicToLearn = allTopics.find(t => !completedTopics.includes(t.title))

  return (
    <div className={cn("w-full max-w-md mx-auto py-8 space-y-12", className)}>
      {chapters.map((chapter, chapterIndex) => (
        <div key={chapter.id} className="relative">
          {/* Chapter Header */}
          <div className="flex flex-col items-center mb-6 z-10 relative">
             <div className="bg-card border border-border px-4 py-2 rounded-xl shadow-sm mb-2 text-center">
                <h3 className="font-bold text-lg text-primary">Unit {chapter.order}</h3>
                <p className="text-sm text-muted-foreground font-medium">{chapter.title}</p>
             </div>
          </div>

          {/* Topics Path */}
          <div className="flex flex-col items-center space-y-12 relative py-4">
             {chapter.topics.map((topic, topicIndex) => {
                // Create a winding zig-zag pattern
                // Pattern: center, left, center, right, repeat
                const pattern = topicIndex % 4;
                let offsetClass = "translate-x-0";
                if (pattern === 1) offsetClass = "-translate-x-12 sm:-translate-x-20";
                if (pattern === 3) offsetClass = "translate-x-12 sm:translate-x-20";
                
                const isCompleted = completedTopics.includes(topic.title);
                const isCurrent = topic.title === nextTopicToLearn?.title;

                return (
                  <div 
                    key={topicIndex} 
                    className={cn("relative z-10 group transition-transform duration-500", offsetClass)}
                    ref={isCurrent ? currentTopicRef : null}
                  >
                      <div className="flex flex-col items-center">
                        <button 
                          onClick={() => !disabled && onTopicClick?.(topic.title, topic.content, topic.id)}
                          disabled={disabled}
                          className={cn(
                            "relative flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full text-primary-foreground shadow-[0_6px_0_0_rgba(0,0,0,0.2)] border-4 transition-all duration-200",
                            isCompleted ? "bg-green-500 border-green-600 hover:bg-green-600" : isCurrent ? "bg-amber-500 border-amber-600 animate-[pulse_3s_cubic-bezier(0.4,0,0.6,1)_infinite] hover:bg-amber-600" : "bg-card border-muted-foreground/30 text-muted-foreground",
                            isCurrent && "scale-110 shadow-[0_8px_0_0_rgba(0,0,0,0.2)] ring-4 ring-amber-500/30",
                            disabled ? "opacity-50 cursor-not-allowed" : "hover:scale-110 active:scale-95 active:shadow-none hover:shadow-[0_4px_0_0_rgba(0,0,0,0.2)]"
                          )}
                        >
                           {isCompleted ? (
                             <Check className="h-8 w-8 sm:h-10 sm:w-10 fill-current" />
                           ) : isCurrent ? (
                             <Play className="h-8 w-8 sm:h-10 sm:w-10 fill-current ml-1" />
                           ) : (
                             <Star className="h-8 w-8 sm:h-10 sm:w-10 fill-current opacity-50" />
                           )}
                        </button>
                        
                        {isCurrent && (
                          <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md animate-[bounce_3s_infinite] w-max z-20">
                            START HERE
                            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-amber-500 rotate-45"></div>
                          </div>
                        )}

                        <span className={cn(
                          "mt-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-center max-w-[100px] line-clamp-2",
                          isCurrent ? "text-foreground" : "text-muted-foreground"
                        )}>
                          {topic.title}
                        </span>
                      </div>
                  </div>
                )
             })}
          </div>
        </div>
      ))}
    </div>
  )
}
