// lib/achievements.ts
export type Achievement = {
  id: string;
  name: string;
  description: string;
  icon: string; // Lucide icon name, e.g., 'Trophy'
  unlocked: boolean;
  progress?: number; // 0-100 for unlocked progress if applicable
};

export const achievements: Achievement[] = [
  {
    id: "1",
    name: "First Test Completed",
    description: "Complete your first test.",
    icon: "ClipboardCheck",
    unlocked: true,
    progress: 100,
  },
  {
    id: "2",
    name: "First 90+ Score",
    description: "Score 90% or higher in a test.",
    icon: "Trophy",
    unlocked: true,
    progress: 100,
  },
  {
    id: "3",
    name: "Perfect Test",
    description: "Score 100% in a test.",
    icon: "CheckCircle",
    unlocked: false,
    progress: 60,
  },

  {
    id: "4",
    name: "3-Day Streak",
    description: "Study for 3 consecutive days.",
    icon: "Flame",
    unlocked: true,
    progress: 100,
  },
  {
    id: "5",
    name: "7-Day Streak",
    description: "Study for 7 consecutive days.",
    icon: "Flame",
    unlocked: true,
    progress: 100,
  },
  {
    id: "6",
    name: "30-Day Streak",
    description: "Maintain a 30-day study streak.",
    icon: "Calendar",
    unlocked: false,
    progress: 40,
  },
  {
    id: "7",
    name: "100-Day Discipline",
    description: "Maintain a 100-day study streak.",
    icon: "CalendarCheck",
    unlocked: false,
    progress: 15,
  },

  {
    id: "8",
    name: "Physics Master",
    description: "Master all physics modules.",
    icon: "Sigma",
    unlocked: false,
    progress: 35,
  },
  {
    id: "9",
    name: "Math Whiz",
    description: "Master all math modules.",
    icon: "Calculator",
    unlocked: true,
    progress: 100,
  },
  {
    id: "10",
    name: "Chemistry Ace",
    description: "Master all chemistry modules.",
    icon: "Beaker",
    unlocked: false,
    progress: 20,
  },

  {
    id: "11",
    name: "5 Tests Above 90%",
    description: "Score above 90% in five different tests.",
    icon: "TrendingUp",
    unlocked: false,
    progress: 60,
  },
  {
    id: "12",
    name: "10 Perfect Scores",
    description: "Achieve ten perfect test scores.",
    icon: "Award",
    unlocked: false,
    progress: 30,
  },
  {
    id: "13",
    name: "Top 1% Performer",
    description: "Rank in the top 1% of all users.",
    icon: "Crown",
    unlocked: false,
    progress: 5,
  },

  {
    id: "14",
    name: "Early Bird",
    description: "Study before 7 AM consistently.",
    icon: "Sun",
    unlocked: true,
    progress: 100,
  },
  {
    id: "15",
    name: "Night Owl",
    description: "Study after midnight consistently.",
    icon: "Moon",
    unlocked: false,
    progress: 50,
  },
  {
    id: "16",
    name: "Marathon Study Session",
    description: "Complete a long uninterrupted study session.",
    icon: "Timer",
    unlocked: false,
    progress: 70,
  },
  // Add more as needed...
];