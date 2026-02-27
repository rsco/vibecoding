export interface Member {
  id: string;
  name: string;
  color: string; // hex color for avatar/chip
}

export interface Chore {
  id: string;
  title: string;
  assigneeId: string | null;
  recurrence: {
    type: 'none' | 'daily';
    interval: number; // 1 = every day, 2 = every other day, etc.
    startDate: string; // "YYYY-MM-DD"
    endDate?: string;  // "YYYY-MM-DD", optional
  };
}

export interface ChoreCompletion {
  choreId: string;
  date: string; // "YYYY-MM-DD"
}

export interface AppState {
  members: Member[];
  chores: Chore[];
  completions: ChoreCompletion[];
}

export interface ChoreOccurrence {
  chore: Chore;
  date: string;
  isCompleted: boolean;
}
