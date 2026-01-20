"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Bell, Palette, GraduationCap, Camera, Save } from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { createClient } from "@/lib/supabase/client"

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null)
  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
  })
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUser(user)
        const fullName = user.user_metadata?.full_name || ""
        const [first, ...lastParts] = fullName.split(" ")
        setProfileData({
          firstName: first || "",
          lastName: lastParts.join(" ") || "",
          email: user.email || "",
        })
      }
    }
    getUser()
  }, [supabase])

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    testReminders: true,
    studyReminders: false,
    weeklyReport: true,
  })

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Header with mobile nav */}
          <div className="mb-6 sm:mb-8">
            <AppHeader title="Settings" subtitle="Manage your account and preferences" showSearch={false} />
          </div>

          <Tabs defaultValue="profile" className="space-y-4 sm:space-y-6">
            <TabsList className="grid w-full max-w-md grid-cols-4">
              <TabsTrigger value="profile" className="gap-1 sm:gap-2 px-2 sm:px-3">
                <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Profile</span>
              </TabsTrigger>
              <TabsTrigger value="academic" className="gap-1 sm:gap-2 px-2 sm:px-3">
                <GraduationCap className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Academic</span>
              </TabsTrigger>
              <TabsTrigger value="notifications" className="gap-1 sm:gap-2 px-2 sm:px-3">
                <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Alerts</span>
              </TabsTrigger>
              <TabsTrigger value="appearance" className="gap-1 sm:gap-2 px-2 sm:px-3">
                <Palette className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Theme</span>
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="text-base sm:text-lg">Profile Information</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Update your personal details</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-4 sm:space-y-6">
                  <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                    <div className="relative">
                      <Avatar className="h-16 w-16 sm:h-20 sm:w-20">
                        <AvatarImage src="/student-avatar.png" />
                        <AvatarFallback className="text-base sm:text-lg">
                          {profileData.firstName[0]}{profileData.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <Button
                        size="icon"
                        variant="outline"
                        className="absolute -bottom-1 -right-1 h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-transparent"
                      >
                        <Camera className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </Button>
                    </div>
                    <div className="text-center sm:text-left">
                      <h3 className="font-medium text-foreground text-sm sm:text-base">Profile Photo</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground">JPG, PNG or GIF. Max 2MB</p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:space-y-2">
                      <Label htmlFor="firstName" className="text-xs sm:text-sm">
                        First Name
                      </Label>
                      <Input 
                        id="firstName" 
                        value={profileData.firstName} 
                        onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                        className="text-sm" 
                      />
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      <Label htmlFor="lastName" className="text-xs sm:text-sm">
                        Last Name
                      </Label>
                      <Input 
                        id="lastName" 
                        value={profileData.lastName} 
                        onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                        className="text-sm" 
                      />
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      <Label htmlFor="email" className="text-xs sm:text-sm">
                        Email
                      </Label>
                      <Input 
                        id="email" 
                        type="email" 
                        value={profileData.email} 
                        readOnly
                        className="text-sm bg-muted cursor-not-allowed" 
                      />
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      <Label htmlFor="phone" className="text-xs sm:text-sm">
                        Phone Number
                      </Label>
                      <Input id="phone" defaultValue="+92 300 1234567" className="text-sm" />
                    </div>
                    <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                      <Label htmlFor="address" className="text-xs sm:text-sm">
                        Address
                      </Label>
                      <Input id="address" defaultValue="Lahore, Punjab, Pakistan" className="text-sm" />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button className="gap-2 w-full sm:w-auto">
                      <Save className="h-4 w-4" />
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Academic Tab */}
            <TabsContent value="academic">
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="text-base sm:text-lg">Academic Information</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Your educational details</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-4 sm:space-y-6">
                  <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:space-y-2">
                      <Label className="text-xs sm:text-sm">Class</Label>
                      <Select defaultValue="10">
                        <SelectTrigger className="text-sm">
                          <SelectValue placeholder="Select class" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="9th">9th Class</SelectItem>
                          <SelectItem value="10th">10th Class</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      <Label className="text-xs sm:text-sm">Program</Label>
                      <Select defaultValue="fsc">
                        <SelectTrigger className="text-sm">
                          <SelectValue placeholder="Select program" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fsc">FSc (Pre-Medical)</SelectItem>
                          <SelectItem value="fsc-eng">FSc (Pre-Engineering)</SelectItem>
                          <SelectItem value="ics">ICS</SelectItem>
                          <SelectItem value="icom">I.Com</SelectItem>
                          <SelectItem value="fa">F.A</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      <Label className="text-xs sm:text-sm">Board</Label>
                      <Select defaultValue="lahore">
                        <SelectTrigger className="text-sm">
                          <SelectValue placeholder="Select board" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lahore">BISE Lahore</SelectItem>
                          <SelectItem value="rawalpindi">BISE Rawalpindi</SelectItem>
                          <SelectItem value="faisalabad">BISE Faisalabad</SelectItem>
                          <SelectItem value="multan">BISE Multan</SelectItem>
                          <SelectItem value="gujranwala">BISE Gujranwala</SelectItem>
                          <SelectItem value="sargodha">BISE Sargodha</SelectItem>
                          <SelectItem value="dg-khan">BISE D.G Khan</SelectItem>
                          <SelectItem value="bahawalpur">BISE Bahawalpur</SelectItem>
                          <SelectItem value="sahiwal">BISE Sahiwal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      <Label htmlFor="rollNo" className="text-xs sm:text-sm">
                        Roll Number
                      </Label>
                      <Input id="rollNo" defaultValue="123456" className="text-sm" />
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      <Label htmlFor="school" className="text-xs sm:text-sm">
                        School/College
                      </Label>
                      <Input id="school" defaultValue="Government College Lahore" className="text-sm" />
                    </div>
                    <div className="space-y-1.5 sm:space-y-2">
                      <Label className="text-xs sm:text-sm">Batch Year</Label>
                      <Select defaultValue="2024">
                        <SelectTrigger className="text-sm">
                          <SelectValue placeholder="Select year" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2024">2024</SelectItem>
                          <SelectItem value="2025">2025</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button className="gap-2 w-full sm:w-auto">
                      <Save className="h-4 w-4" />
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications">
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="text-base sm:text-lg">Notification Preferences</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Choose how you want to be notified</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-3 sm:space-y-4">
                  {[
                    { key: "email", label: "Email Notifications", desc: "Receive updates via email" },
                    { key: "push", label: "Push Notifications", desc: "Receive push notifications" },
                    { key: "testReminders", label: "Test Reminders", desc: "Get reminded before tests" },
                    { key: "studyReminders", label: "Study Reminders", desc: "Daily study time reminders" },
                    { key: "weeklyReport", label: "Weekly Report", desc: "Receive weekly summary" },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between rounded-lg border border-border p-3 sm:p-4"
                    >
                      <div className="space-y-0.5">
                        <Label className="text-xs sm:text-sm">{item.label}</Label>
                        <p className="text-[10px] sm:text-sm text-muted-foreground">{item.desc}</p>
                      </div>
                      <Switch
                        checked={notifications[item.key as keyof typeof notifications]}
                        onCheckedChange={(checked) => setNotifications({ ...notifications, [item.key]: checked })}
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Appearance Tab */}
            <TabsContent value="appearance">
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <CardTitle className="text-base sm:text-lg">Appearance</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Customize how EduBot looks</CardDescription>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-4 sm:space-y-6">
                  <div className="space-y-3 sm:space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs sm:text-sm">Theme</Label>
                      <div className="grid grid-cols-3 gap-2 sm:gap-4">
                        <button className="flex flex-col items-center gap-1.5 sm:gap-2 rounded-lg border-2 border-primary p-2.5 sm:p-4">
                          <div className="h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-white border border-border" />
                          <span className="text-xs sm:text-sm font-medium">Light</span>
                        </button>
                        <button className="flex flex-col items-center gap-1.5 sm:gap-2 rounded-lg border border-border p-2.5 sm:p-4 hover:border-primary/50">
                          <div className="h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-gray-900" />
                          <span className="text-xs sm:text-sm font-medium">Dark</span>
                        </button>
                        <button className="flex flex-col items-center gap-1.5 sm:gap-2 rounded-lg border border-border p-2.5 sm:p-4 hover:border-primary/50">
                          <div className="h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-gradient-to-br from-white to-gray-900" />
                          <span className="text-xs sm:text-sm font-medium">System</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 sm:space-y-2">
                      <Label className="text-xs sm:text-sm">Language</Label>
                      <Select defaultValue="en">
                        <SelectTrigger className="w-full max-w-xs text-sm">
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="ur">اردو (Urdu)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5 sm:space-y-2">
                      <Label className="text-xs sm:text-sm">Font Size</Label>
                      <Select defaultValue="medium">
                        <SelectTrigger className="w-full max-w-xs text-sm">
                          <SelectValue placeholder="Select size" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="small">Small</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="large">Large</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
