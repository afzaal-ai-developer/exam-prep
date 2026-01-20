"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { useTheme } from "next-themes"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Settings,
  Palette,
  User,
  Shield,
  Info,
  Sun,
  Moon,
  Monitor,
} from "lucide-react"

const sections = [
  { id: "general", label: "General", icon: Settings },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "account", label: "Account", icon: User },
  { id: "privacy", label: "Data & Privacy", icon: Shield },
  { id: "about", label: "About", icon: Info },
]

export function SettingsSections() {
  const [active, setActive] = React.useState("general")
  const [dark, setDark] = React.useState(true)

  return (
    <div className="flex h-[70vh] ">
      {/* Left sidebar */}
      <aside className="w-42 bg-muted/40 p-2">
        {sections.map(({ id, label, icon: Icon }) => (
          <Button
            key={id}
            variant={active === id ? "secondary" : "ghost"}
            className="w-full justify-start gap-2"
            onClick={() => setActive(id)}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Button>
        ))}
      </aside>

      {/* Right content */}
      <main className="flex-1 overflow-y-auto px-4 py-3 ">
        {active === "general" && <General />}
        {active === "appearance" && <Appearance />}
        {active === "account" && <Account />}
        {active === "privacy" && <Privacy />}
        {active === "about" && <About />}
      </main>
    </div>
  )
}

/* ---------------- Sections ---------------- */

function General() {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">General</h3>

      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">Keyboard shortcuts</p>
          <p className="text-sm text-muted-foreground">
            Enable app shortcuts
          </p>
        </div>
        <Switch />
      </div>

      <Separator />

      <div className="space-y-2">
        <p className="font-medium">Language</p>
        <Select defaultValue="en">
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="ur">Urdu</SelectItem>
            <SelectItem value="fr">French</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

function Appearance() {
  const { theme, setTheme } = useTheme()
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="font-medium">Theme</p>
        <div className="flex justify-between">
          <Button onClick={() => setTheme('dark')} variant={"outline"} className=" w-24! h-13!">
            <Moon />
            Dark
          </Button>
          <Button onClick={() => setTheme('light')} variant={"outline"} className=" w-24! h-13!">
            <Sun />
            Light
          </Button>
          <Button onClick={() => setTheme('system')} variant={"outline"} className=" w-24! h-13!">
            <Monitor />
            System
          </Button>
        </div>
      </div>

      {/* <Separator /> */}

      <div className="flex items-center justify-between">
        <p className="font-light text-sm">Compact mode</p>
        <Switch />
      </div>
      <div className="flex items-center justify-between">
        <p className="font-light text-sm">Wrap Long Lines of Code By Default</p>
        <Switch />
      </div>
      <div className="flex items-center justify-between">
        <p className="font-light text-sm">Enable Starry Background</p>
        <Switch />
      </div>
    </div>
  )
}

function Account() {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Account</h3>
      <p className="text-sm text-muted-foreground">
        zaib@email.com
      </p>
      <Button variant="outline">Manage subscription</Button>
    </div>
  )
}

function Privacy() {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Data & Privacy</h3>

      <div className="flex items-center justify-between">
        <p className="font-medium">Chat history</p>
        <Switch defaultChecked />
      </div>

      <Separator />

      <Button variant="destructive">
        Clear chat history
      </Button>
    </div>
  )
}

function About() {
  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">About</h3>
      <p className="text-sm text-muted-foreground">
        ChatGPT-style settings built with shadcn/ui
      </p>
      <p className="text-sm text-muted-foreground">
        Version 1.0.0
      </p>
    </div>
  )
}
