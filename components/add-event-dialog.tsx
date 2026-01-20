"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, Loader2 } from "lucide-react"
import { createEvent } from "@/app/schedule/actions"
import { useToast } from "@/components/ui/use-toast"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format, addDays } from "date-fns"
import { cn } from "@/lib/utils"
import { CalendarIcon } from "lucide-react"

interface AddEventDialogProps {
  courses: { _id: string; title: string; chapters: { title: string }[] }[]
}

export function AddEventDialog({ courses = [] }: AddEventDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const [priority, setPriority] = useState("Medium")
  const [title, setTitle] = useState("")
  const [subject, setSubject] = useState("")
  const [type, setType] = useState("test")
  const [subtype, setSubtype] = useState("")
  const [date, setDate] = useState<Date | undefined>(addDays(new Date(), 1)) // Default to tomorrow
  const [startTime, setStartTime] = useState("09:00")
  const [endTime, setEndTime] = useState("10:00")
  
  // Chapter selection
  const [selectedChapters, setSelectedChapters] = useState<string[]>([])

  const selectedCourse = courses.find(c => c.title === subject)
  const availableChapters = selectedCourse ? selectedCourse.chapters : []

  // Reset fields when dialog opens/closes
  useEffect(() => {
     if(!open) {
        setTitle("")
        setSubject("")
        setType("test")
        setSubtype("")
        setPriority("Medium")
        setSelectedChapters([])
        setDate(addDays(new Date(), 1))
     }
  }, [open])

  const handleChapterToggle = (chapterTitle: string) => {
    setSelectedChapters(prev => 
      prev.includes(chapterTitle) 
        ? prev.filter(c => c !== chapterTitle)
        : [...prev, chapterTitle]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Basic Validation
    if (!title || !subject || !date || !startTime || !endTime) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    // Date Validation: Must be tomorrow or later
    const today = new Date()
    today.setHours(0,0,0,0)
    if (date <= today) {
       toast({
        title: "Validation Error",
        description: "Date must be the next date of today or later.",
        variant: "destructive",
      })
      return
    }

    // Chapter Validation for Test
    if (type === 'test' && selectedChapters.length === 0) {
       toast({
        title: "Validation Error",
        description: "Please select at least one chapter for the test.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const result = await createEvent({
        title,
        subject,
        priority,
        chapters: selectedChapters,
        type,
        subtype,
        date,
        startTime,
        endTime,
      })

      if (result.success) {
        toast({
          title: "Event Added",
          description: type === "exam" || type === "test" 
            ? "Event added. A Viva Test has been scheduled for Saturday." 
            : "Event added successfully.",
        })
        setOpen(false)
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to add event.",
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Add Event
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Event</DialogTitle>
          <DialogDescription>
            Schedule a test or exam.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="priority" className="text-right">
              Priority
            </Label>
            <Select onValueChange={setPriority} value={priority}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">
              Title
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="col-span-3"
              placeholder="e.g., Physics Midterm"
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="subject" className="text-right">
              Subject
            </Label>
            <Select onValueChange={setSubject} value={subject}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select course" />
              </SelectTrigger>
              <SelectContent>
                {courses.map(course => (
                  <SelectItem key={course._id} value={course.title}>
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="type" className="text-right">
              Type
            </Label>
            <Select onValueChange={setType} value={type}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="test">Test</SelectItem>
                <SelectItem value="exam">Exam</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {type === "exam" && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="subtype" className="text-right">
                Exam Type
              </Label>
              <Select onValueChange={setSubtype} value={subtype}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select exam type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Final Exam">Final Exam</SelectItem>
                  <SelectItem value="Pre Exam">Pre Exam</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {type === "test" && (
            <>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="subtype" className="text-right">
                  Test Type
                </Label>
                <Select onValueChange={setSubtype} value={subtype}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select test type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MCQs Base">MCQs Base</SelectItem>
                    <SelectItem value="Theory Base">Theory Base</SelectItem>
                    <SelectItem value="Mix">Mix</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {subject && availableChapters.length > 0 && (
                <div className="grid grid-cols-4 items-start gap-4">
                  <Label className="text-right pt-2">Chapters</Label>
                  <div className="col-span-3 space-y-2 border rounded-md p-3">
                    {availableChapters.map((chapter) => (
                      <div key={chapter.title} className="flex items-center space-x-2">
                        <Checkbox 
                          id={chapter.title} 
                          checked={selectedChapters.includes(chapter.title)}
                          onCheckedChange={() => handleChapterToggle(chapter.title)}
                        />
                        <label
                          htmlFor={chapter.title}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {chapter.title}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "col-span-3 justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(date) => date <= new Date()} // Disable past/today in calendar picker
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">Time</Label>
            <div className="col-span-3 flex items-center gap-2">
              <Input 
                type="time" 
                value={startTime} 
                onChange={(e) => setStartTime(e.target.value)}
                className="flex-1"
              />
              <span>to</span>
              <Input 
                type="time" 
                value={endTime} 
                onChange={(e) => setEndTime(e.target.value)}
                className="flex-1"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Event
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
