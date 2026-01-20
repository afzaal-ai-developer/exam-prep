import type React from "react"
import type { Metadata } from "next"
import { Inter, Plus_Jakarta_Sans } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/components/theme-provider"
import { StudyTrackerWrapper } from "@/components/study-tracker-wrapper" // Import the wrapper
import "./globals.css"
import NextTopLoader from 'nextjs-toploader';
import { SidebarProvider } from "@/components/ui/sidebar"

const _inter = Inter({ subsets: ["latin"] })
const _jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "EduBot - AI Learning Platform for Punjab Board",
  description:
    "AI-powered learning assistant for Class 9 & 10 Punjab Board students. Track progress, take tests, and learn with AI.",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased`}>
        <SidebarProvider>
          <NextTopLoader
            color="var(--primary)"
            showSpinner={false}
          />
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <main className="w-full">
            {children}

            </main>
          </ThemeProvider>
          <StudyTrackerWrapper /> {/* Add the tracker wrapper here */}
          <Analytics />
        </SidebarProvider>
      </body>
    </html>
  )
}
