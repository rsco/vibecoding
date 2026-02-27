import type { ChoreOccurrence, Member } from '../../types';
import { ChoreChip } from './ChoreChip';
import { toDateString } from '../../utils/calendar';

interface DayCellProps {
  dateStr: string;
  currentMonth: number; // 0-based
  occurrences: ChoreOccurrence[];
  members: Member[];
  onToggle: (choreId: string, date: string) => void;
}

export function DayCell({ dateStr, currentMonth, occurrences, members, onToggle }: DayCellProps) {
  const date = new Date(dateStr + 'T00:00:00');
  const isCurrentMonth = date.getMonth() === currentMonth;
  const isToday = dateStr === toDateString(new Date());

  const memberMap = new Map(members.map((m) => [m.id, m]));

  return (
    <div
      className={`min-h-[100px] p-1 border-b border-r border-gray-200 ${
        isCurrentMonth ? 'bg-white' : 'bg-gray-50'
      }`}
    >
      {/* Day number */}
      <div className="flex justify-end mb-1">
        <span
          className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full
            ${isToday
              ? 'bg-blue-600 text-white'
              : isCurrentMonth
              ? 'text-gray-900'
              : 'text-gray-400'
            }`}
        >
          {date.getDate()}
        </span>
      </div>

      {/* Chore chips */}
      <div>
        {occurrences.map((occ) => (
          <ChoreChip
            key={occ.chore.id}
            occurrence={occ}
            member={occ.chore.assigneeId ? memberMap.get(occ.chore.assigneeId) : undefined}
            onToggle={() => onToggle(occ.chore.id, occ.date)}
          />
        ))}
      </div>
    </div>
  );
}
