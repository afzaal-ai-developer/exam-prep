import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Clock } from "lucide-react"

interface Event {
  subject: string
  time: string
  date: string
  type: 'test' | 'class' | 'assignment'
}

interface UpcomingScheduleProps {
  events: Event[]
}

export function UpcomingSchedule({ events }: UpcomingScheduleProps) {
  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Upcoming
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {events.length > 0 ? (
          events.map((item, index) => (
            <div key={index} className="flex items-center gap-3 rounded-lg bg-muted/50 p-2.5">
              <div
                className={`h-2 w-2 rounded-full ${
                  item.type === "test" ? "bg-rose-500" : item.type === "class" ? "bg-blue-500" : "bg-amber-500"
                }`}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{item.subject}</p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {item.time} - {item.date}
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No upcoming events</p>
        )}
      </CardContent>
    </Card>
  )
}

