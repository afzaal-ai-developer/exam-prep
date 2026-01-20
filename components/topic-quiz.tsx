"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { CheckCircle, XCircle, Loader2, Trophy, Award, Meh, Frown } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface Question {
  question: string
  options: string[]
  correctAnswer: string
}

interface TopicQuizProps {
  topicTitle: string
  topicContent?: string
  courseId: string
  onComplete: () => void
  onCancel: () => void
}

export function TopicQuiz({ topicTitle, topicContent, courseId, onComplete, onCancel }: TopicQuizProps) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(true)
  const [quizCompleted, setQuizCompleted] = useState(false)
  const [resultTag, setResultTag] = useState<string | null>(null)

  // Fetch questions on mount
  useState(() => {
    const fetchQuestions = async () => {
      try {
        const res = await fetch("/api/quiz/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topicTitle, topicContent }),
        })
        const data = await res.json()
        if (data.questions) {
          setQuestions(data.questions)
        } else {
          toast({ title: "Error", description: "Failed to generate quiz", variant: "destructive" })
          onCancel()
        }
      } catch (error) {
        console.error(error)
        toast({ title: "Error", description: "Failed to generate quiz", variant: "destructive" })
        onCancel()
      } finally {
        setLoading(false)
      }
    }
    fetchQuestions()
  })

  const handleNext = () => {
    if (!selectedAnswer) return

    const isCorrect = selectedAnswer === questions[currentQuestionIndex].correctAnswer
    if (isCorrect) setScore(prev => prev + 1)

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
      setSelectedAnswer(null)
    } else {
      finishQuiz(isCorrect ? score + 1 : score)
    }
  }

  const finishQuiz = async (finalScore: number) => {
    setLoading(true)
    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          topicTitle,
          score: finalScore,
          totalQuestions: questions.length
        })
      })
      const data = await res.json()
      setResultTag(data.tag)
      setQuizCompleted(true)
      
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (loading && questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Generating questions for {topicTitle}...</p>
      </div>
    )
  }

  if (quizCompleted) {
    let Icon = Meh
    let color = "text-yellow-500"
    let message = "Good effort!"

    if (resultTag === "Extraordinary") { Icon = Trophy; color = "text-purple-500"; message = "Outstanding Performance!" }
    else if (resultTag === "Excellent") { Icon = Award; color = "text-green-500"; message = "Excellent Job!" }
    else if (resultTag === "Medium") { Icon = Meh; color = "text-blue-500"; message = "Keep Practicing!" }
    else { Icon = Frown; color = "text-red-500"; message = "Needs Improvement" }

    return (
      <Card className="w-full max-w-lg mx-auto border-2 border-primary/20 text-center p-6">
        <CardContent className="flex flex-col items-center space-y-4 pt-6">
          <Icon className={`h-16 w-16 ${color} animate-bounce`} />
          <h2 className="text-2xl font-bold">{message}</h2>
          <p className="text-muted-foreground text-lg">You scored {score} / {questions.length}</p>
          <div className={`px-4 py-1 rounded-full text-white font-semibold text-sm ${
            resultTag === "Extraordinary" ? "bg-purple-500" :
            resultTag === "Excellent" ? "bg-green-500" :
            resultTag === "Medium" ? "bg-blue-500" : "bg-red-500"
          }`}>
            {resultTag}
          </div>
        </CardContent>
        <CardFooter className="justify-center pt-4">
          <Button onClick={onComplete} className="w-full sm:w-auto">
            Complete & Continue
          </Button>
        </CardFooter>
      </Card>
    )
  }

  const question = questions[currentQuestionIndex]

  return (
    <Card className="w-full max-w-xl mx-auto border-2 border-border shadow-lg">
      <CardHeader>
        <div className="flex justify-between items-center text-sm text-muted-foreground mb-2">
          <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
          <span>Score: {score}</span>
        </div>
        <CardTitle className="text-lg">{question?.question}</CardTitle>
      </CardHeader>
      <CardContent>
        <RadioGroup value={selectedAnswer || ""} onValueChange={setSelectedAnswer} className="space-y-3">
          {question?.options.map((option, idx) => (
            <div key={idx} className={`flex items-center space-x-2 border p-3 rounded-lg cursor-pointer transition-colors ${selectedAnswer === option ? "border-primary bg-primary/5" : "border-border hover:bg-muted"}`}>
              <RadioGroupItem value={option} id={`q-${idx}`} />
              <Label htmlFor={`q-${idx}`} className="flex-1 cursor-pointer">{option}</Label>
            </div>
          ))}
        </RadioGroup>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleNext} disabled={!selectedAnswer}>
          {currentQuestionIndex === questions.length - 1 ? "Finish" : "Next"}
        </Button>
      </CardFooter>
    </Card>
  )
}
