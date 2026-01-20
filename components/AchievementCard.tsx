// components/AchievementCard.tsx
import { achievements } from '@/lib/achievements';
import { AchievementItem } from './AchievementItem';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export function AchievementCard() {
  const displayedAchievements = achievements.slice(0, 6);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Achievements</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {displayedAchievements.map((ach) => (
          <AchievementItem key={ach.id} {...ach} />
        ))}
      </CardContent>
      <div className="p-4 border-t">
        <Link href="/achievements">
          <Button variant="outline" className="w-full">
            View All
          </Button>
        </Link>
      </div>
    </Card>
  );
}