"use client"

import React, { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle, ChevronRight, RefreshCw, Trophy, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface McqOption {
  text: string
}

interface Mcq {
  _id: string
  question: string
  options: string[]
  correctOption: number
}

interface TestData {
  _id: string
  title: string
  mcqs: Mcq[]
}

interface TestPlayerModalProps {
  isOpen: boolean
  onClose: () => void
  test: TestData
  onComplete: (score: number, passed: boolean) => void
}

export function TestPlayerModal({ isOpen, onClose, test, onComplete }: TestPlayerModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [isAnswered, setIsAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [showResults, setShowResults] = useState(false)

  // Safety check
  if (!test || !test.mcqs || test.mcqs.length === 0) {
     return null;
  }

  const currentQuestion = test.mcqs[currentIndex]
  const isLastQuestion = currentIndex === test.mcqs.length - 1
  const passingScore = Math.ceil(test.mcqs.length * 0.5) // 50% to pass

  const handleOptionSelect = (index: number) => {
    if (isAnswered) return
    setSelectedOption(index)
  }

  const handleCheckAnswer = () => {
    if (selectedOption === null) return
    
    const isCorrect = selectedOption === currentQuestion.correctOption
    if (isCorrect) {
      setScore(prev => prev + 1)
    }
    setIsAnswered(true)
  }

  const handleNext = () => {
    if (isLastQuestion) {
      const finalScore = score + (selectedOption === currentQuestion.correctOption ? 1 : 0)
      // Wait, score is already updated by handleCheckAnswer? 
      // Yes, handleCheckAnswer runs BEFORE user clicks "Next Question" (which is this button).
      // So 'score' state is accurate for questions 0 to N-1.
      // Wait, current logic: User answers -> Clicks Check -> State Updates -> User clicks Next -> handleNext runs.
      // So score is ALREADY updated. 
      setShowResults(true)
    } else {
      setCurrentIndex(prev => prev + 1)
      setSelectedOption(null)
      setIsAnswered(false)
    }
  }
  
  const finishTest = () => {
      const passed = score >= passingScore
      onComplete(score, passed)
  }

  const handleRetry = () => {
    setCurrentIndex(0)
    setSelectedOption(null)
    setIsAnswered(false)
    setScore(0)
    setShowResults(false)
  }

  if (showResults) {
    const passed = score >= passingScore
    const percentage = Math.round((score / test.mcqs.length) * 100)

    return (
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="text-center text-2xl">Test Results</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-6 space-y-4">
            <div className={cn(
              "w-24 h-24 rounded-full flex items-center justify-center border-4",
              passed ? "bg-green-100 border-green-500 text-green-600" : "bg-red-100 border-red-500 text-red-600"
            )}>
              <Trophy className="w-10 h-10" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold">{passed ? "Congratulations!" : "Keep Practicing"}</h3>
              <p className="text-muted-foreground mt-1">
                You scored {score} out of {test.mcqs.length} ({percentage}%)
              </p>
            </div>
            
            {passed ? (
               <p className="text-sm text-green-600 font-medium">Topic marked as completed!</p>
            ) : (
               <p className="text-sm text-red-600 font-medium">You need 50% to complete this topic.</p>
            )}
          </div>
          <DialogFooter className="sm:justify-center gap-2">
            {!passed && (
                <Button onClick={handleRetry} variant="outline">
                    <RefreshCw className="mr-2 h-4 w-4" /> Try Again
                </Button>
            )}
            <Button onClick={finishTest} className={passed ? "w-full" : ""}>
              {passed ? "Continue Learning" : "Close"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex justify-between items-center pr-4">
            <DialogTitle>{test.title}</DialogTitle>
            <span className="text-sm text-muted-foreground">
                Question {currentIndex + 1}/{test.mcqs.length}
            </span>
          </div>
          <DialogDescription>
            Select the correct answer to proceed.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
            {/* Question */}
            <h3 className="font-medium text-lg leading-relaxed">
                {currentQuestion.question}
            </h3>

            {/* Options */}
            <div className="space-y-2.5">
                {currentQuestion.options.map((option, idx) => {
                    const isSelected = selectedOption === idx
                    const isCorrect = idx === currentQuestion.correctOption
                    
                    let className = "w-full justify-start text-left h-auto py-3 px-4 relative"

                    if (isAnswered) {
                        if (isCorrect) {
                            className += " bg-green-100 border-green-500 hover:bg-green-100 text-green-900"
                        } else if (isSelected && !isCorrect) {
                            className += " bg-red-100 border-red-500 hover:bg-red-100 text-red-900"
                        } else {
                            className += " opacity-50"
                        }
                    } else if (isSelected) {
                        className += " border-primary ring-1 ring-primary bg-primary/5"
                    }

                    return (
                        <Button
                            key={idx}
                            variant="outline"
                            className={className}
                            onClick={() => handleOptionSelect(idx)}
                            disabled={isAnswered}
                        >
                            <div className="flex items-center w-full">
                                <span className="mr-3 flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full border border-current opacity-70 text-xs">
                                    {String.fromCharCode(65 + idx)}
                                </span>
                                <span className="flex-1">{option}</span>
                                {isAnswered && isCorrect && <CheckCircle className="absolute right-4 h-5 w-5 text-green-600" />}
                                {isAnswered && isSelected && !isCorrect && <XCircle className="absolute right-4 h-5 w-5 text-red-600" />}
                            </div>
                        </Button>
                    )
                })}
            </div>
        </div>

        <DialogFooter>
            {!isAnswered ? (
                <Button onClick={handleCheckAnswer} disabled={selectedOption === null} className="w-full sm:w-auto">
                    Check Answer
                </Button>
            ) : (
                <Button onClick={handleNext} className="w-full sm:w-auto">
                    {isLastQuestion ? "Show Results" : "Next Question"} <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
            )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
