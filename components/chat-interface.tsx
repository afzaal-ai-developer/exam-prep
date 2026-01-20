"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Bot, User, Sparkles, BookOpen, Calculator, Atom, Leaf, Copy, ThumbsUp, ThumbsDown, PanelLeft, Plus, ChevronLeft, CheckCircle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { MobileNav } from "@/components/mobile-nav"
import Link from "next/link"
import { toast } from "@/components/ui/use-toast"
import { TestPlayerModal } from "@/components/test-player-modal"

const suggestedTopics = [
  { icon: Atom, label: "Physics", query: "Explain electromagnetic induction" },
  { icon: Calculator, label: "Math", query: "How to solve integration problems?" },
  { icon: BookOpen, label: "Chemistry", query: "What are organic compounds?" },
  { icon: Leaf, label: "Biology", query: "Explain DNA replication process" },
]

const subjectConfig: Record<string, { icon: any, query: string }> = {
  "Physics": { icon: Atom, query: "Explain electromagnetic induction" },
  "Mathematics": { icon: Calculator, query: "How to solve integration problems?" },
  "Chemistry": { icon: BookOpen, query: "What are organic compounds?" },
  "Biology": { icon: Leaf, query: "Explain DNA replication process" },
  "Computer Science": { icon: BookOpen, query: "Explain variables and data types" },
  "English": { icon: BookOpen, query: "How to write an essay?" },
}

import { CourseMap } from "@/components/course-map"

interface ChatInterfaceProps {
  userName: string
  enrolledSubjects: string[]
  subjectTopics?: Record<string, { title: string, content: string }>
  courseId?: string
  courseContext?: string
  chapters?: any[]
  initialCompletedTopics?: string[]
  onToggleSidebar?: () => void
  onOpenMobileSidebar?: () => void
}

export function ChatInterface({ userName, enrolledSubjects, subjectTopics = {}, courseId, courseContext, chapters, initialCompletedTopics = [], onToggleSidebar, onOpenMobileSidebar }: ChatInterfaceProps) {
  const router = useRouter()
  const [view, setView] = useState<"map" | "chat">("map")
  const [completedTopics, setCompletedTopics] = useState<string[]>(initialCompletedTopics)
  
  // Test/Quiz State
  const [isCheckingTest, setIsCheckingTest] = useState(false)
  const [testData, setTestData] = useState<any>(null)
  const [isTestOpen, setIsTestOpen] = useState(false)

  // Determine which topics to display based on enrollment
  const displayTopics = enrolledSubjects.length > 0 
    ? enrolledSubjects.map(subject => {
        const nextTopic = subjectTopics[subject];
        const config = subjectConfig[subject] || { icon: BookOpen };
        
        return {
          icon: config.icon,
          label: subject,
          query: nextTopic ? `Explain ${nextTopic.title}` : `Tell me about ${subject}`,
          topicName: nextTopic?.title,
          content: nextTopic?.content // Store content for context
        }
      })
    : [];

  // Format subjects list for the greeting
  const subjectsList = enrolledSubjects.length > 0
    ? enrolledSubjects.length === 1 
      ? enrolledSubjects[0]
      : `${enrolledSubjects.slice(0, -1).join(", ")} and ${enrolledSubjects.slice(-1)}`
    : "your subjects";

  const initialGreeting = `Assalam-o-Alaikum, ${userName}! I'm your AI tutor specialized in Punjab Board syllabus for Class 9 and 10. I can help you with ${subjectsList}. What would you like to learn today?`

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: initialGreeting,
    },
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [activeContext, setActiveContext] = useState<{ id?: string, title: string, content: string } | null>(null)
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    if (view === "chat") {
      scrollToBottom()
    }
  }, [messages, isTyping, view])

  // Clear messages when switching views, but keep greeting if new chat
  useEffect(() => {
    if (view === "map") {
      setMessages([{ role: "assistant", content: initialGreeting }])
      setCurrentSessionId(null)
    }
  }, [view, initialGreeting])

  const sendMessage = async (text: string, context: { title: string, content: string } | null) => {
    if (!text.trim()) return

    const userMessage = { role: "user", content: text }
    setMessages((prev) => [...prev, userMessage])
    setIsTyping(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          topicTitle: context?.title,
          topicContent: context?.content,
          sessionId: currentSessionId,
          courseId: courseId
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `HTTP Error ${response.status}`)
      }

      // Update Session ID if provided (for new sessions)
      const newSessionId = response.headers.get("X-Session-Id")
      if (newSessionId && !currentSessionId) {
        setCurrentSessionId(newSessionId)
      }

      if (!response.body) throw new Error("No response body")

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let aiResponseText = ""

      setMessages((prev) => [...prev, { role: "assistant", content: "" }])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        aiResponseText += chunk
        
        setMessages((prev) => {
          const newMessages = [...prev]
          newMessages[newMessages.length - 1].content = aiResponseText
          return newMessages
        })
      }
    } catch (error: any) {
      console.error("Chat error:", error)
      let errorMessage = "Sorry, I encountered an error. Please try again."
      
      if (error.message?.includes("429") || error.message?.includes("Too Many Requests")) {
        errorMessage = "I'm receiving too many requests right now. Please wait a moment and try again."
      }
      
      setMessages((prev) => [...prev, { role: "assistant", content: errorMessage }])
    } finally {
      setIsTyping(false)
    }
  }

  const handleSend = () => {
    sendMessage(input, activeContext)
    setInput("")
  }

  const handleTopicClick = (query: string, title?: string, content?: string) => {
    setInput(query)
    if (title && content) {
      setActiveContext({ title, content })
    }
  }

  const handleMapTopicClick = async (title: string, content?: string, id?: string) => {
    // Transition to chat view
    setView("chat")
    
    // Set context
    if (title && content) {
      setActiveContext({ id, title, content })
    }

    // Temporary loading state
    setMessages([
      {
        role: "assistant",
        content: `Loading your chat history for **${title}**...`,
      },
    ])

    try {
      // Fetch history
      const res = await fetch(`/api/chat/history?courseId=${courseId}&topicTitle=${encodeURIComponent(title)}`)
      if (res.ok) {
        const data = await res.json()
        
        if (data.sessionId && data.messages.length > 0) {
          // Resume existing session
          setMessages(data.messages)
          setCurrentSessionId(data.sessionId)
        } else {
          // Start new session (no history found)
          setMessages([
            {
              role: "assistant",
              content: `Great choice! Let's start learning about **${title}**. What specifically would you like to know, or should I give you an overview?`,
            },
          ])
          setCurrentSessionId(null) // Ensure backend creates new ID on first message
        }
      } else {
        throw new Error("Failed to fetch history")
      }
    } catch (error) {
      console.error("History fetch error:", error)
      // Fallback to new chat if error
      setMessages([
        {
          role: "assistant",
          content: `Great choice! Let's start learning about **${title}**. What specifically would you like to know, or should I give you an overview?`,
        },
      ])
      setCurrentSessionId(null)
    }
    
    // Reset input
    setInput("")
  }

    const handleResetChat = () => {

      setView("map")

      setMessages([{ role: "assistant", content: initialGreeting }])

      setActiveContext(null)

      setInput("")

    }

  const handleMarkCompleted = async () => {
    if (!activeContext?.title || !courseId) return
    
    setIsCheckingTest(true)

    try {
      // 1. Check if a test exists for this topic
      const queryParams = new URLSearchParams({
        courseId,
        topicTitle: activeContext.title
      })
      
      if (activeContext.id) {
        queryParams.append("topicId", activeContext.id)
      }

      const res = await fetch(`/api/tests/get-by-topic?${queryParams.toString()}`)
      const data = await res.json()

      if (data.found && data.test) {
        // Test found, open modal
        setTestData(data.test)
        setIsTestOpen(true)
      } else {
        // No test found, mark complete immediately (Fallback)
        await completeTopicWithoutTest()
      }

    } catch (error) {
      console.error("Error checking for test:", error)
      // Fallback: try to mark complete anyway or show error
      toast({
         title: "Error",
         description: "Could not verify topic requirements. Please try again.",
         variant: "destructive"
      })
    } finally {
      setIsCheckingTest(false)
    }
  }

  const completeTopicWithoutTest = async () => {
      try {
          const res = await fetch("/api/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              courseId,
              topicTitle: activeContext?.title
            })
          })

          if (res.ok) {
            setCompletedTopics(prev => [...prev, activeContext?.title || ""])
            toast({
              title: "Topic Completed!",
              description: "Great job! Moving to the next topic...",
            })
            moveToNextTopic()
          }
      } catch (e) {
          console.error("Completion error", e)
      }
  }

  const handleTestComplete = async (score: number, passed: boolean) => {
     if (passed) {
        // Also verify we have activeContext
        if (!activeContext?.title) return

        try {
            const res = await fetch("/api/progress", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    courseId,
                    topicTitle: activeContext.title
                })
            })

            if (res.ok) {
                setCompletedTopics(prev => [...prev, activeContext.title])
                toast({
                    title: "Test Passed!",
                    description: `You scored ${score}. Topic marked as completed.`,
                })
                setIsTestOpen(false)
                moveToNextTopic()
            }
        } catch (e) {
            console.error(e)
            toast({ title: "Error", description: "Failed to save progress", variant: "destructive" })
        }
     } else {
         // Failed
         setIsTestOpen(false)
         toast({
             title: "Test Failed",
             description: "You didn't pass. Review the topic and try again.",
             variant: "destructive"
         })
     }
  }

  const moveToNextTopic = () => {
    if (chapters) {
        const allTopics = chapters.flatMap(ch => ch.topics)
        const currentIndex = allTopics.findIndex((t: any) => t.title === activeContext?.title)

        if (currentIndex !== -1 && currentIndex < allTopics.length - 1) {
            const nextTopic = allTopics[currentIndex + 1]
            setTimeout(() => {
                handleMapTopicClick(nextTopic.title, nextTopic.content, nextTopic.id)
            }, 1500)
        } else {
            setTimeout(() => {
                handleResetChat()
            }, 1500)
        }
    }
  }

  
      return (
  
        <div className="flex flex-col min-h-[100dvh] justify-between relative">
       
          {isTestOpen && testData && (
            <TestPlayerModal 
              isOpen={isTestOpen}
              onClose={() => setIsTestOpen(false)}
              test={testData}
              onComplete={handleTestComplete}
            />
          )}

          <div>
  
            {/* Header - sticky top */}
  
    
          <div className="sticky top-0 z-30 shrink-0 flex items-center justify-between border-b border-border px-3 sm:px-6 py-2.5 sm:py-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">

            <div className="flex items-center gap-2 sm:gap-3">

              <MobileNav />

              {onToggleSidebar && (

                <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="hidden xl:flex text-muted-foreground hover:text-foreground">

                  <PanelLeft className="h-5 w-5" />

                </Button>

              )}

              {onOpenMobileSidebar && (

                <Button variant="ghost" size="icon" onClick={onOpenMobileSidebar} className="flex xl:hidden text-muted-foreground hover:text-foreground">

                  <BookOpen className="h-5 w-5" />

                </Button>

              )}

              <div className="flex h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10 items-center justify-center rounded-xl bg-primary shrink-0">

                <Bot className="h-4 w-4 sm:h-5 sm:w-5 text-primary-foreground" />

              </div>

              <div className="hidden md:block">

                <h1 className="font-semibold text-foreground flex items-center gap-2 text-sm sm:text-base">

                  AI Tutor

                  <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-amber-500" />

                </h1>

                <p className="text-[10px] sm:text-xs text-muted-foreground">Punjab Board - Class 9 & 10</p>

              </div>

            </div>

  

            <div className="flex items-center gap-2">

                          {view === "chat" && (

                            <>

                                              {!completedTopics.includes(activeContext?.title || "") && (

                                                <Button 
                                                  variant="default" 
                                                  size="sm" 
                                                  onClick={handleMarkCompleted}
                                                  disabled={isCheckingTest}
                                                  className="text-xs sm:text-sm h-8 sm:h-9 px-3 bg-green-600 hover:bg-green-700 text-white transition-all duration-300 hover:scale-105 active:scale-95 shadow-md hover:shadow-green-500/50"
                                                >
                                                  {isCheckingTest ? (
                                                      <Loader2 className="mr-1 sm:mr-2 h-4 w-4 animate-spin" />
                                                  ) : (
                                                      <CheckCircle className="mr-1 sm:mr-2 h-4 w-4" />
                                                  )}
                                                  <span className="hidden sm:inline">{isCheckingTest ? "Checking..." : "Mark Completed"}</span>
                                                  <span className="sm:hidden">{isCheckingTest ? "..." : "Done"}</span>
                                                </Button>

                                              )}

                              

                              <Button 

                                variant="outline" 

                                size="sm" 

                                onClick={handleResetChat}

                                className="text-xs sm:text-sm h-8 sm:h-9 px-3 hover:bg-accent transition-colors"

                              >

                                <ChevronLeft className="mr-1 sm:mr-2 h-4 w-4" />

                                Back

                              </Button>

                            </>

                          )}

              

            </div>

          </div>

  

          {/* Messages / Map - Flexible area */}

          <div className="flex-1 px-4 sm:px-6">

            <div className="mx-auto max-w-3xl py-4 sm:py-6 space-y-4 sm:space-y-6">

              {view === "map" && chapters && chapters.length > 0 ? (

                 <div className="pt-4 pb-10">

                   <CourseMap 

                     chapters={chapters} 

                     onTopicClick={handleMapTopicClick} 

                     completedTopics={completedTopics}

                     disabled={isTyping} 

                   />

                 </div>

              ) : (

  
              <>
                {messages.map((message, index) => (
                  <div key={index} className={cn("flex gap-2 sm:gap-3", message.role === "user" ? "flex-row-reverse" : "")}>
                    <div
                      className={cn(
                        "flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full",
                        message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
                      )}
                    >
                      {message.role === "user" ? (
                        <User className="h-3 w-3 sm:h-4 sm:w-4" />
                      ) : (
                        <Bot className="h-3 w-3 sm:h-4 sm:w-4" />
                      )}
                    </div>
                    <div
                      className={cn(
                        "max-w-[85%] sm:max-w-[80%] rounded-2xl px-3 sm:px-4 py-2 sm:py-3",
                        message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
                      )}
                    >
                      <p className="text-xs sm:text-sm whitespace-pre-wrap">{message.content}</p>
                      {message.role === "assistant" && message.content && (
                        <div className="mt-2 flex items-center gap-1 border-t border-border/50 pt-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground hover:text-foreground"
                          >
                            <Copy className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground hover:text-foreground"
                          >
                            <ThumbsUp className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground hover:text-foreground"
                          >
                            <ThumbsDown className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex gap-2 sm:gap-3">
                    <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                      <Bot className="h-3 w-3 sm:h-4 sm:w-4" />
                    </div>
                    <div className="rounded-2xl bg-muted px-3 sm:px-4 py-2 sm:py-3">
                      <div className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                        <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                        <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 animate-bounce rounded-full bg-muted-foreground" />
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Suggested Topics - fallback if no chapters or standard chat */}
            {view === "map" && (!chapters || chapters.length === 0) && displayTopics.length > 0 && (
              <div className="pt-4">
                <p className="mb-3 text-xs sm:text-sm text-muted-foreground">Quick topics to get started:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {displayTopics.map((topic) => (
                    <button
                      key={topic.label}
                      onClick={() => handleTopicClick(topic.query, topic.topicName, topic.content)}
                      className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 sm:p-3 text-left transition-colors hover:bg-muted"
                    >
                      <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-muted">
                        <topic.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-medium text-foreground">{topic.label}</p>
                        <p className="text-[10px] sm:text-xs text-muted-foreground line-clamp-1">
                          {(topic as any).topicName || topic.query}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        </div>
      </div>

      {/* Input - sticky/fixed at the bottom */}
      <div className="sticky bottom-0 z-30 shrink-0 border-t border-border p-3 sm:p-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-3xl">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                placeholder="Ask anything about your syllabus..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="pr-24 py-5 sm:py-6 text-sm sm:text-base"
              />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">

                <Button
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  onClick={handleSend}
                  disabled={!input.trim()}
                >
                  <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Button>
              </div>
            </div>
          </div>
          <p className="mt-2 text-center text-[10px] sm:text-xs text-muted-foreground">
            AI Tutor can make mistakes. Verify important information with your textbooks.
          </p>
        </div>
      </div>
    </div>
  )
}
