"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"
import {
    LayoutDashboard,
    MessageSquare,
    BookOpen,
    Library,
    FileText,
    TrendingUp, // Added for AI Prediction
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    EllipsisVertical,
    User,
    Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "next-themes"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarFooter, SidebarMenu, SidebarMenuAction, SidebarMenuButton, SidebarMenuItem, SidebarSeparator, useSidebar } from "./ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SettingsDialog } from '@/components/settings/settings-dialog'
import { ProfileDialog } from '@/components/profileDialog'
import Image from "next/image"
import LogoWhite from '@/public/v3-logo.png'
import LogoBlack from '@/public/bw2.png'

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/" },
    { icon: MessageSquare, label: "AI Tutor", href: "/chat" },
    { icon: Sparkles, label: "Voice Agent", href: "/voice-agent" },
    { icon: BookOpen, label: "Subjects", href: "/subjects" },
    { icon: Library, label: "Enroll Book", href: "/enroll" },
    { icon: FileText, label: "Tests", href: "/tests" },
    { icon: TrendingUp, label: "AI Prediction", href: "/ai-prediction" }, // Added AI Prediction
]

export function Sidebar() {

    const { open, setOpen, collapsed, setCollapsed } = useSidebar()
    const [isSettingOpen, setIsSettingOpen] = useState(false)
    const [isProfileOpen, setIsProfileOpen] = useState(false)

    const [user, setUser] = useState<any>(null)
    const pathname = usePathname()
    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        const getUser = async () => {
            const {
                data: { user },
            } = await supabase.auth.getUser()
            setUser(user)
        }
        getUser()

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
        })

        return () => subscription.unsubscribe()
    }, [supabase])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push("/auth/login")
    }


    return (
        <aside
            className={cn(
                "relative hidden md:flex flex-col border-r border-border bg-card transition-all duration-300 ",
                collapsed ? "w-19" : "w-56",
            )}
        >
            {/* Logo */}
            <div className="flex h-16 items-center gap-3 border-b border-border p-4 overflow-hidden">
                <div className="flex shrink-0 h-10 w-10 items-center justify-center rounded-xl bg-transparent">
                    {/* <GraduationCap className="h-6 w-6 text-primary-foreground" /> */}

                    <Image
                        src={LogoWhite}
                        alt="Logo"
                        width={40}
                        height={40}
                        className="hidden rounded opacity-95 dark:block"
                    />
                    <Image
                        src={LogoBlack}
                        alt="Logo"
                        width={40}
                        height={40}
                        className=" rounded opacity-95 dark:hidden "
                    />


                </div>
                {!collapsed && (
                    <div className="flex flex-col flex-nowrap">
                        <span className="font-semibold text-foreground flex-nowrap ">ilm Dost</span>
                        <span className="text-xs text-muted-foreground text-nowrap">Punjab Board</span>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 p-4">
                {navItems.map((item) => {
                    const isActive = pathname === item.href
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={cn(
                                "flex text-nowrap overflow-hidden items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                        >
                            <item.icon className="h-5 w-5 shrink-0" />
                            {!collapsed && <span>{item.label}</span>}
                        </Link>
                    )
                })}
            </nav>

            <SidebarSeparator className="self-center" />

            {/* Footer */}
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton className="py-6">
                                    <Avatar>
                                        <AvatarImage src="https://github.com/shadcn.png" />
                                        <AvatarFallback>CN</AvatarFallback>
                                    </Avatar>
                                    {!collapsed &&
                                        <>
                                            <div className="text flex flex-col">
                                                <span className="text-nowrap">M.Shah Zaib</span>
                                                <span className="text-muted-foreground">@lakhera</span>
                                            </div>
                                            <EllipsisVertical className="ml-auto" />
                                        </>
                                    }
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                                side="right"
                                align="end"
                                sideOffset={4}
                                className="w-56"
                            >
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm text-muted-foreground font-medium leading-none">
                                            Account
                                        </p>
                                    </div>
                                </DropdownMenuLabel>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem>
                                    <button className="flex gap-3 w-full" onClick={(e) => {
                                        e.preventDefault()
                                        setIsProfileOpen(true)
                                    }}>
                                        <User className="mr-2 h-4 w-4" />
                                        <span>Profile</span>
                                    </button>
                                </DropdownMenuItem>

                                <DropdownMenuItem>
                                    <button className="flex  gap-2 items-center w-full"
                                        onClick={(e) => {
                                            e.preventDefault()
                                            setIsSettingOpen(true)
                                        }}
                                    >
                                        <Settings className="mr-2 h-4 w-4" />
                                        <span>Settings</span>
                                    </button>
                                </DropdownMenuItem>

                                <DropdownMenuItem>
                                    <button className="flex gap-3" onClick={() => setIsProfileOpen(true)}>
                                        <Sparkles className="mr-2 h-4 w-4 text-yellow-500" />
                                        <span>Upgrade</span>
                                    </button>

                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem className="text-red-500 focus:text-red-500">
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Log out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
            <SettingsDialog open={isSettingOpen} onOpenChange={setIsSettingOpen} />
            <ProfileDialog open={isProfileOpen} onOpenChange={setIsProfileOpen} />


            {/* Collapse Toggle */}
            <Button
                variant="outline"
                size="icon"
                className="absolute -right-3 top-20 h-6 w-6 rounded-full border bg-background shadow-sm"
                onClick={() => setCollapsed(!collapsed)}
            >
                {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
            </Button>
        </aside>
    )
}
