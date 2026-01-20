"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { ChevronRight, ChevronLeft, CheckCircle, XCircle, AlertCircle } from "lucide-react"
import { submitTestResult } from "@/app/tests/[id]/actions"
import { toast } from "@/components/ui/use-toast"

interface TestPlayerProps {
  testId: string
  title: string
  questions: {
    _id?: string
    question: string
    options: string[]
    correctOption: number // Only used for verification, ideally shouldn't be sent to client if strict security needed, but okay for now
  }[]
}

export function TestPlayer({ testId, title, questions }: TestPlayerProps) {
  const router = useRouter()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({}) // index -> selectedOption
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  const handleOptionSelect = (value: string) => {
    if (isSubmitted) return
    setAnswers({
      ...answers,
      [currentQuestionIndex]: parseInt(value),
    })
  }

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const calculateScore = () => {
    let correctCount = 0
    const detailedAnswers = questions.map((q, index) => {
      const selected = answers[index]
      const isCorrect = selected === q.correctOption
      if (isCorrect) correctCount++
      return {
        questionId: q._id || `q-${index}`,
        selectedOption: selected ?? -1,
        isCorrect,
      }
    })
    return { correctCount, detailedAnswers }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    const { correctCount, detailedAnswers } = calculateScore()
    const finalScore = Math.round((correctCount / questions.length) * 100)
    setScore(finalScore)

    try {
      const result = await submitTestResult({
        testId,
        score: finalScore,
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        answers: detailedAnswers,
      })

      if (result.success) {
        setIsSubmitted(true)
        toast({
          title: "Test Submitted",
          description: `You scored ${finalScore}%`,
        })
      } else {
        toast({
          title: "Error",
          description: "Failed to save results, but here is your score.",
          variant: "destructive",
        })
        setIsSubmitted(true) // Show result anyway
      }
    } catch (error) {
      console.error(error)
      toast({
         title: "Error",
         description: "Something went wrong.",
         variant: "destructive"
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
           <CardHeader className="text-center">
             <CardTitle className="text-3xl">Result</CardTitle>
           </CardHeader>
           <CardContent className="text-center space-y-4">
              <div className="text-6xl font-bold text-primary">{score}%</div>
              <p className="text-muted-foreground">
                You answered {Math.round((score / 100) * questions.length)} out of {questions.length} questions correctly.
              </p>
              <Button onClick={() => router.push("/tests")}>Back to Tests</Button>
           </CardContent>
        </Card>

        <div className="space-y-4">
           <h3 className="text-xl font-semibold">Review</h3>
           {questions.map((q, index) => {
             const userAnswer = answers[index]
             const isCorrect = userAnswer === q.correctOption
             return (
               <Card key={index} className={`border-l-4 ${isCorrect ? "border-l-green-500" : "border-l-red-500"}`}>
                 <CardHeader>
                   <CardTitle className="text-base flex items-start gap-2">
                     <span className="text-muted-foreground">{index + 1}.</span>
                     <span>{q.question}</span>
                   </CardTitle>
                 </CardHeader>
                 <CardContent>
                   <div className="space-y-2">
                     {q.options.map((opt, optIndex) => (
                       <div key={optIndex} className={`flex items-center gap-2 p-2 rounded text-sm ${
                         optIndex === q.correctOption ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100" :
                         optIndex === userAnswer && !isCorrect ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100" : ""
                       }`}>
                          {optIndex === q.correctOption && <CheckCircle className="h-4 w-4" />}
                          {optIndex === userAnswer && !isCorrect && <XCircle className="h-4 w-4" />}
                          <span>{String.fromCharCode(65 + optIndex)}. {opt}</span>
                       </div>
                     ))}
                   </div>
                 </CardContent>
               </Card>
             )
           })}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
       <div className="mb-4 space-y-2">
         <div className="flex justify-between items-center">
            <h1 className="font-bold text-lg">{title}</h1>
            <span className="text-sm text-muted-foreground">
              {currentQuestionIndex + 1} / {questions.length}
            </span>
         </div>
         <Progress value={progress} className="h-2" />
       </div>

       <Card className="flex-1 flex flex-col">
         <CardContent className="pt-6 flex-1 overflow-y-auto">
            <h2 className="text-xl font-medium mb-6">{currentQuestion.question}</h2>
            
            <RadioGroup 
              value={answers[currentQuestionIndex]?.toString()} 
              onValueChange={handleOptionSelect}
              className="space-y-3"
            >
              {currentQuestion.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-2 border rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => handleOptionSelect(index.toString())}>
                  <RadioGroupItem value={index.toString()} id={`opt-${index}`} />
                  <Label htmlFor={`opt-${index}`} className="flex-1 cursor-pointer font-normal text-base">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
         </CardContent>
         <CardFooter className="flex justify-between border-t p-4 bg-muted/20">
            <Button 
              variant="outline" 
              onClick={handlePrevious} 
              disabled={currentQuestionIndex === 0}
            >
              <ChevronLeft className="mr-2 h-4 w-4" /> Previous
            </Button>
            
            {currentQuestionIndex === questions.length - 1 ? (
              <Button onClick={handleSubmit} disabled={submitting}>
                 {submitting ? "Submitting..." : "Submit Test"}
              </Button>
            ) : (
              <Button onClick={handleNext}>
                Next <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            )}
         </CardFooter>
       </Card>
    </div>
  )
}
