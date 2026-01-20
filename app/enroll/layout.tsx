import { Sidebar } from "@/components/sidebar"
import { AppHeader } from "@/components/app-header"

export default function EnrollLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto flex flex-col">
        {/* We add a header here to match other pages, or let the children handle it */}
        <div className="flex-1">
             {children}
        </div>
      </main>
    </div>
  )
}
