import { Sidebar } from "@/components/sidebar"
import { AchievementsPage } from "@/components/AchievementsPage"

export default function ChatPage() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-hidden">
        <AchievementsPage />
      </main>
    </div>
  )
}
