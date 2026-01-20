import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface Subject {
  name: string
  progress: number
  color: string
}

interface SubjectProgressProps {
  subjects: Subject[]
}

export function SubjectProgress({ subjects }: SubjectProgressProps) {
  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Subject Progress</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {subjects.length > 0 ? (
          subjects.map((subject) => (
            <div key={subject.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-foreground">{subject.name}</span>
                <span className="text-muted-foreground">{subject.progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full ${subject.color} transition-all`}
                  style={{ width: `${subject.progress}%` }}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No subjects found</p>
        )}
      </CardContent>
    </Card>
  )
}

