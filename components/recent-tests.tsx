import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChevronRight, FileText } from "lucide-react"
import Link from "next/link"

interface RecentTestsProps {
  tests: {
    subject: string
    topic: string
    score: number
    total: number
    date: string
    status: string
  }[]
}

const subjectColors: Record<string, string> = {
  Physics: "bg-blue-100 text-blue-700",
  Chemistry: "bg-emerald-100 text-emerald-700",
  Mathematics: "bg-amber-100 text-amber-700",
  Biology: "bg-rose-100 text-rose-700",
}

export function RecentTests({ tests = [] }: RecentTestsProps) {
  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold">Recent Tests</CardTitle>
        <Link href="/tests">
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
            View All <ChevronRight className="h-3 w-3" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tests.length === 0 ? (
             <div className="text-center py-6 text-muted-foreground text-sm">
                No recent tests taken.
             </div>
          ) : (
            tests.map((test, index) => (
              <div
                key={index}
                className="flex items-center gap-3 sm:gap-4 rounded-lg border border-border p-2.5 sm:p-3 transition-colors hover:bg-muted/50"
              >
                <div className="hidden xs:flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-muted">
                  <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-foreground text-xs sm:text-sm">{test.subject}</p>
                    <Badge
                      variant={test.status === "passed" ? "default" : "destructive"}
                      className="text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0"
                    >
                      {test.status === "passed" ? "Passed" : "Review"}
                    </Badge>
                  </div>
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{test.topic}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-semibold text-foreground text-sm sm:text-base">
                    {test.score}%
                  </p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground">{test.date}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}