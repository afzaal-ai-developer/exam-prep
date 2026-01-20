"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Plus, Trash2, Save, Loader2, FileJson, AlertCircle, CheckCircle, Sparkles } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { getChapters, submitTest } from "@/app/admin/tests/actions"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface CreateTestFormProps {
  courses: { _id: string; title: string }[]
}

type Priority = "High" | "Medium" | "Low"

interface Mcq {
  question: string
  options: [string, string, string, string]
  correctOption: number
  priority: Priority
}

interface Topic {
  _id: string
  title: string
  content: string
}

interface Chapter {
  _id: string
  title: string
  topics: Topic[]
}

export default function CreateTestForm({ courses }: CreateTestFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  
  const [loading, setLoading] = useState(false)
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [availableTopics, setAvailableTopics] = useState<Topic[]>([])
  
  const [courseId, setCourseId] = useState("")
  const [chapterId, setChapterId] = useState("")
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null) // Store the full selected topic
  const [title, setTitle] = useState("")
  const [priority, setPriority] = useState<Priority>("Medium")
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false)
  
  const [mcqs, setMcqs] = useState<Mcq[]>([
    { question: "", options: ["", "", "", ""], correctOption: 0, priority: "Medium" }
  ])

  const [jsonInput, setJsonInput] = useState("")
  const [importError, setImportError] = useState<string | null>(null)

  const handleCourseChange = async (value: string) => {
    setCourseId(value)
    setChapterId("") // Reset chapter
    setSelectedTopic(null)   // Reset topic
    setAvailableTopics([])
    const fetchedChapters = await getChapters(value)
    setChapters(fetchedChapters)
  }

  const handleChapterChange = (value: string) => {
    setChapterId(value)
    setSelectedTopic(null)
    const selectedChapter = chapters.find(c => c._id === value)
    setAvailableTopics(selectedChapter?.topics || [])
  }

  const handleTopicChange = (value: string) => {
    const topic = availableTopics.find(t => t._id === value)
    setSelectedTopic(topic || null)
    if (topic) {
      setTitle(topic.title)
    } else {
      setTitle("")
    }
  }

  const addMcq = () => {
    setMcqs([
      ...mcqs,
      { question: "", options: ["", "", "", ""], correctOption: 0, priority: "Medium" }
    ])
  }

  const removeMcq = (index: number) => {
    if (mcqs.length > 1) {
      const newMcqs = [...mcqs]
      newMcqs.splice(index, 1)
      setMcqs(newMcqs)
    }
  }

  const updateMcq = (index: number, field: keyof Mcq, value: any) => {
    const newMcqs = [...mcqs]
    newMcqs[index] = { ...newMcqs[index], [field]: value }
    setMcqs(newMcqs)
  }

  const updateOption = (mcqIndex: number, optionIndex: number, value: string) => {
    const newMcqs = [...mcqs]
    const newOptions = [...newMcqs[mcqIndex].options] as [string, string, string, string]
    newOptions[optionIndex] = value
    newMcqs[mcqIndex].options = newOptions
    setMcqs(newMcqs)
  }

  const handleJsonParse = () => {
    setImportError(null)
    try {
      const parsed = JSON.parse(jsonInput)
      
      if (!Array.isArray(parsed)) {
        throw new Error("Input must be a JSON array of objects.")
      }

      const validMcqs: Mcq[] = []

      parsed.forEach((item, idx) => {
        if (!item.question || typeof item.question !== 'string') {
          throw new Error(`Item ${idx + 1}: Missing or invalid 'question'.`)
        }
        if (!Array.isArray(item.options) || item.options.length !== 4) {
          throw new Error(`Item ${idx + 1}: 'options' must be an array of 4 strings.`)
        }
        if (typeof item.correctOption !== 'number' || item.correctOption < 0 || item.correctOption > 3) {
          throw new Error(`Item ${idx + 1}: 'correctOption' must be a number between 0 and 3.`)
        }

        validMcqs.push({
          question: item.question,
          options: item.options as [string, string, string, string],
          correctOption: item.correctOption,
          priority: (["High", "Medium", "Low"].includes(item.priority) ? item.priority : "Medium") as Priority
        })
      })

      if (validMcqs.length === 0) {
        throw new Error("No valid MCQs found in the input.")
      }

      setMcqs(validMcqs)
      toast({
        title: "Import Successful",
        description: `Successfully loaded ${validMcqs.length} questions.`,
      })
      setJsonInput("") // Clear input on success
      
    } catch (e: any) {
      setImportError(e.message)
      toast({
        title: "Import Failed",
        description: e.message,
        variant: "destructive"
      })
    }
  }

  const handleGenerateQuiz = async () => {
    if (!selectedTopic) {
      toast({
        title: "No Topic Selected",
        description: "Please select a topic to generate a quiz.",
        variant: "destructive",
      })
      return
    }

    if (!selectedTopic.content) {
      toast({
        title: "Missing Topic Content",
        description: "The selected topic does not have content to generate a quiz from.",
        variant: "destructive",
      })
      return
    }

    setIsGeneratingQuiz(true)
    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicTitle: selectedTopic.title,
          topicContent: selectedTopic.content,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to generate quiz from AI.")
      }

      const generatedMcqs: Mcq[] = await response.json()
      
      if (generatedMcqs.length === 0) {
        toast({
          title: "No Questions Generated",
          description: "The AI did not generate any questions. Please try again or provide more detailed topic content.",
          variant: "destructive",
        })
        return
      }

      setMcqs(generatedMcqs)
      toast({
        title: "Quiz Generated",
        description: `Successfully generated ${generatedMcqs.length} questions!`,
      })
    } catch (error: any) {
      console.error("Generate quiz error:", error)
      toast({
        title: "Error Generating Quiz",
        description: error.message || "An unexpected error occurred during quiz generation.",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingQuiz(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!courseId || !chapterId || !title) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Book, Chapter, Title).",
        variant: "destructive",
      })
      return
    }

    // Validate MCQs
    for (let i = 0; i < mcqs.length; i++) {
      if (!mcqs[i].question.trim()) {
        toast({
          title: "Validation Error",
          description: `Question ${i + 1} is empty.`,
          variant: "destructive",
        })
        return
      }
      if (mcqs[i].options.some(opt => !opt.trim())) {
         toast({
          title: "Validation Error",
          description: `All options for Question ${i + 1} must be filled.`,
          variant: "destructive",
        })
        return
      }
    }

    setLoading(true)
    try {
      const result = await submitTest({
        courseId,
        chapterId,
        topicId: selectedTopic?._id || undefined,
        title,
        priority,
        mcqs,
      })

      if (result.success) {
        toast({
          title: "Success",
          description: "Test created successfully!",
        })
        router.push("/admin/tests")
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to create test.",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const sampleJson = `[
  {
    "question": "What is the unit of force?",
    "options": ["Newton", "Joule", "Watt", "Pascal"],
    "correctOption": 0,
    "priority": "Medium"
  },
  {
    "question": "Which gas is used in photosynthesis?",
    "options": ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
    "correctOption": 2,
    "priority": "High"
  }
]`

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Test Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="course">Book (Course)</Label>
              <Select onValueChange={handleCourseChange} value={courseId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a book" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course._id} value={course._id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="chapter">Chapter</Label>
              <Select 
                onValueChange={handleChapterChange} 
                value={chapterId} 
                disabled={!courseId || chapters.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder={!courseId ? "Select a book first" : "Select a chapter"} />
                </SelectTrigger>
                <SelectContent>
                  {chapters.map((chapter) => (
                    <SelectItem key={chapter._id} value={chapter._id}>
                      {chapter.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="topic">Topic (Optional)</Label>
              <div className="flex gap-2">
                <Select 
                  onValueChange={handleTopicChange} 
                  value={selectedTopic?._id || ""} 
                  disabled={!chapterId || availableTopics.length === 0}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={!chapterId ? "Select a chapter first" : "Select a topic"} />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTopics.map((topic) => (
                      <SelectItem key={topic._id} value={topic._id}>
                        {topic.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button 
                  type="button" 
                  onClick={handleGenerateQuiz} 
                  disabled={!selectedTopic || loading || isGeneratingQuiz}
                  className="shrink-0"
                >
                  {isGeneratingQuiz && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Sparkles className={isGeneratingQuiz ? "hidden" : "mr-2 h-4 w-4"} />
                  Generate Quiz
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Test Title</Label>
              <Input 
                id="title" 
                placeholder="e.g., Chapter 1 Assessment" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Test Priority</Label>
              <Select onValueChange={(val: Priority) => setPriority(val)} value={priority}>
                <SelectTrigger>
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  {["High", "Medium", "Low"].map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="manual" className="space-y-4">
        <div className="flex items-center justify-between">
           <h2 className="text-xl font-semibold">Multiple Choice Questions</h2>
           <TabsList>
             <TabsTrigger value="manual">Manual Entry</TabsTrigger>
             <TabsTrigger value="json">JSON Import</TabsTrigger>
           </TabsList>
        </div>
        
        <TabsContent value="manual" className="space-y-4">
          <div className="flex justify-end">
            <Button type="button" variant="outline" onClick={addMcq}>
                <Plus className="mr-2 h-4 w-4" />
                Add Question
            </Button>
          </div>

            {mcqs.map((mcq, index) => (
            <Card key={index} className="relative">
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-2 text-destructive hover:bg-destructive/10"
                    onClick={() => removeMcq(index)}
                    disabled={mcqs.length === 1}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
                <CardHeader className="pb-2">
                <CardTitle className="text-base">Question {index + 1}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="col-span-1 md:col-span-2 space-y-2">
                    <Label>Question Text</Label>
                    <Textarea 
                        placeholder="Enter the question here..." 
                        value={mcq.question}
                        onChange={(e) => updateMcq(index, "question", e.target.value)}
                    />
                    </div>
                    <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select 
                        value={mcq.priority} 
                        onValueChange={(val) => updateMcq(index, "priority", val)}
                        >
                        <SelectTrigger>
                        <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                        {["High", "Medium", "Low"].map((p) => (
                            <SelectItem key={p} value={p}>
                            {p}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {mcq.options.map((option, optIndex) => (
                    <div key={optIndex} className="flex items-center gap-2">
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-medium ${mcq.correctOption === optIndex ? "bg-primary text-primary-foreground border-primary" : "text-muted-foreground"}`}>
                            {String.fromCharCode(65 + optIndex)}
                        </div>
                        <Input 
                            placeholder={`Option ${optIndex + 1}`}
                            value={option}
                            onChange={(e) => updateOption(index, optIndex, e.target.value)}
                            className={mcq.correctOption === optIndex ? "border-primary ring-1 ring-primary" : ""}
                        />
                        <div className="flex items-center space-x-2">
                            <input
                            type="radio"
                            name={`correct-opt-${index}`}
                            checked={mcq.correctOption === optIndex}
                            onChange={() => updateMcq(index, "correctOption", optIndex)}
                            className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                            />
                        </div>
                    </div>
                    ))}
                </div>
                <p className="text-xs text-muted-foreground text-right">
                    Select the radio button next to the correct option.
                </p>
                </CardContent>
            </Card>
            ))}
        </TabsContent>

        <TabsContent value="json">
            <Card>
                <CardHeader>
                    <CardTitle>Bulk Import</CardTitle>
                    <CardDescription>Paste your MCQs in JSON format below.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Format Required</AlertTitle>
                        <AlertDescription className="text-xs font-mono whitespace-pre-wrap mt-2">
                            {sampleJson}
                        </AlertDescription>
                    </Alert>
                    
                    <div className="space-y-2">
                        <Label>JSON Data</Label>
                        <Textarea 
                            className="min-h-[300px] font-mono text-sm"
                            placeholder="Paste JSON here..."
                            value={jsonInput}
                            onChange={(e) => setJsonInput(e.target.value)}
                        />
                    </div>
                    
                    {importError && (
                        <div className="text-sm text-destructive font-medium flex items-center gap-2">
                            <AlertCircle className="h-4 w-4" />
                            {importError}
                        </div>
                    )}
                    
                    <Button type="button" onClick={handleJsonParse} className="w-full">
                        <FileJson className="mr-2 h-4 w-4" /> Parse & Load Questions
                    </Button>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end pb-10">
        <Button type="submit" size="lg" disabled={loading || isGeneratingQuiz}>
          {(loading || isGeneratingQuiz) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Test
        </Button>
      </div>
    </form>
  )
}
