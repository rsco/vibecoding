import { useState } from 'react';
import type { Chore, ChoreCompletion, Member } from '../../types';
import { getCalendarDays, getOccurrencesForDays } from '../../utils/calendar';
import { DayCell } from './DayCell';
import { Button } from '../UI/Button';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface MonthViewProps {
  chores: Chore[];
  completions: ChoreCompletion[];
  members: Member[];
  onToggleCompletion: (choreId: string, date: string) => void;
}

export function MonthView({ chores, completions, members, onToggleCompletion }: MonthViewProps) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  function goToPrev() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }

  function goToNext() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  function goToToday() {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
  }

  const calendarDays = getCalendarDays(year, month);
  const occurrenceMap = getOccurrencesForDays(chores, completions, calendarDays);
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Month navigation */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-200 bg-white">
        <Button variant="ghost" size="sm" onClick={goToPrev} aria-label="Previous month">
          ‹ Prev
        </Button>
        <span className="flex-1 text-center font-semibold text-gray-800">
          {MONTH_NAMES[month]} {year}
        </span>
        <Button variant="ghost" size="sm" onClick={goToNext} aria-label="Next month">
          Next ›
        </Button>
        <Button
          variant={isCurrentMonth ? 'primary' : 'secondary'}
          size="sm"
          onClick={goToToday}
        >
          Today
        </Button>
      </div>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
        {DAYS_OF_WEEK.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-gray-500 py-2 border-r border-gray-200 last:border-r-0">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 flex-1 overflow-y-auto">
        {calendarDays.map((dateStr) => (
          <DayCell
            key={dateStr}
            dateStr={dateStr}
            currentMonth={month}
            occurrences={occurrenceMap.get(dateStr) ?? []}
            members={members}
            onToggle={onToggleCompletion}
          />
        ))}
      </div>
    </div>
  );
}
