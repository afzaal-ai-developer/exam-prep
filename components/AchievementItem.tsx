// components/AchievementItem.tsx
'use client';

import { Badge } from '@/components/ui/badge';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils'; // Shadcn utility for classNames

interface AchievementItemProps {
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
}

export function AchievementItem({ name, description, icon, unlocked, progress }: AchievementItemProps) {
  const Icon = require('lucide-react')[icon] as LucideIcon;

  return (
    <div className="flex items-center gap-4 p-4 border rounded-lg bg-background">
      <div className={cn('p-2 rounded-full', unlocked ? 'bg-green-100' : 'bg-gray-100')}>
        <Icon className={cn('h-6 w-6', unlocked ? 'text-green-600' : 'text-gray-600')} />
      </div>
      <div className="flex-1">
        <h4 className="font-semibold">{name}</h4>
        <p className="text-sm text-muted-foreground">{description}</p>
        {!unlocked && progress !== undefined && (
          <div className="mt-1 h-1 w-full bg-gray-200 rounded-full">
            <div className="h-1 bg-blue-500 rounded-full" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
      {unlocked ? (
        <Badge variant="default" className="bg-green-500">
          Unlocked
        </Badge>
      ) : (
        <Badge variant="outline">Locked</Badge>
      )}
    </div>
  );
}