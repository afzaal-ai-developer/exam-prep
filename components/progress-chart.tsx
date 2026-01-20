"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

interface ProgressChartProps {
  weeklyData: { day: string; score: number }[]
  monthlyData: { day: string; score: number }[]
  yearlyData: { day: string; score: number }[]
}

export function ProgressChart({ weeklyData, monthlyData, yearlyData }: ProgressChartProps) {
  const [timeRange, setTimeRange] = useState<"week" | "month" | "year">("week")

  const data = 
    timeRange === "week" ? weeklyData :
    timeRange === "month" ? monthlyData :
    yearlyData

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pb-2">
        <CardTitle className="text-base font-semibold">
          {timeRange === "week" ? "Weekly" : timeRange === "month" ? "Monthly" : "Yearly"} Performance
        </CardTitle>
        <div className="flex gap-1">
          <Button 
            variant={timeRange === "week" ? "secondary" : "ghost"} 
            size="sm" 
            className="h-7 text-xs"
            onClick={() => setTimeRange("week")}
          >
            Week
          </Button>
          <Button 
            variant={timeRange === "month" ? "secondary" : "ghost"} 
            size="sm" 
            className="h-7 text-xs"
            onClick={() => setTimeRange("month")}
          >
            Month
          </Button>
          <Button 
            variant={timeRange === "year" ? "secondary" : "ghost"} 
            size="sm" 
            className="h-7 text-xs"
            onClick={() => setTimeRange("year")}
          >
            Year
          </Button>
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <div className="h-[200px] sm:h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                interval={timeRange === "month" ? 3 : 0} 
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                domain={[0, 100]}
                width={30}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "var(--foreground)" }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="var(--primary)"
                strokeWidth={2}
                fill="url(#scoreGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
