"use client"

import { useState } from "react"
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
import { Loader2, Pencil, Trash2 } from "lucide-react"
import { updateEvent, deleteEvent } from "@/app/schedule/actions"
import { useToast } from "@/components/ui/use-toast"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { CalendarIcon } from "lucide-react"

interface EditEventDialogProps {
  event: any // Using any for simplicity as it comes from JSON
}

export function EditEventDialog({ event }: EditEventDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const [title, setTitle] = useState(event.title)
  const [subject, setSubject] = useState(event.subject || "")
  const [type, setType] = useState(event.type)
  const [subtype, setSubtype] = useState(event.subtype || "")
  const [date, setDate] = useState<Date | undefined>(new Date(event.startTime))
  const [startTime, setStartTime] = useState(format(new Date(event.startTime), "HH:mm"))
  const [endTime, setEndTime] = useState(format(new Date(event.endTime), "HH:mm"))

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !date || !startTime || !endTime) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const result = await updateEvent(event._id, {
        title,
        subject,
        type,
        subtype,
        date,
        startTime,
        endTime,
      })

      if (result.success) {
        toast({
          title: "Event Updated",
          description: "Changes saved successfully.",
        })
        setOpen(false)
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to update event.",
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

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this event?")) return

    setLoading(true)
    try {
      const result = await deleteEvent(event._id)
      if (result.success) {
        toast({
          title: "Event Deleted",
          description: "Event has been removed.",
        })
        setOpen(false)
      } else {
        toast({
           title: "Error",
           description: "Failed to delete event.",
           variant: "destructive"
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
        <Button variant="ghost" size="icon" className="h-6 w-6">
          <Pencil className="h-3 w-3" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Event</DialogTitle>
          <DialogDescription>
            Update event details.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleUpdate} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">
              Title
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="col-span-3"
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="subject" className="text-right">
              Subject
            </Label>
            <Input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="col-span-3"
            />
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
          
          <DialogFooter className="flex justify-between sm:justify-between">
            <Button type="button" variant="destructive" size="icon" onClick={handleDelete} disabled={loading}>
                <Trash2 className="h-4 w-4" />
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
