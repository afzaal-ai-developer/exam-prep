"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

export function ThemeToggle({ collapsed = false }: { collapsed?: boolean }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <Button variant="ghost" size={collapsed ? "icon" : "default"} className="w-full justify-start gap-3">
        <Sun className="h-5 w-5" />
        {!collapsed && <span>Theme</span>}
      </Button>
    )
  }

  return (
    <Button
      variant="ghost"
      size={collapsed ? "icon" : "default"}
      className="w-full justify-start gap-3 text-muted-foreground hover:bg-accent hover:text-foreground"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
      {!collapsed && <span>{theme === "dark" ? "Dark Mode" : "Light Mode"}</span>}
    </Button>
  )
}
