import { achievements } from '@/lib/achievements';
import { AchievementItem } from '@/components/AchievementItem';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function AchievementsPage() {
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">All Achievements</h1>
        <Link href="/">
          <Button variant="ghost">Back to Dashboard</Button>
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements.map((ach) => (
          <AchievementItem key={ach.id} {...ach} />
        ))}
      </div>
    </div>
  );
}