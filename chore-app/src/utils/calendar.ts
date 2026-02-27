import type { Chore, ChoreCompletion, ChoreOccurrence } from '../types';

/** Format a Date as "YYYY-MM-DD" in local time */
export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parse "YYYY-MM-DD" into a local-time Date (midnight) */
export function fromDateString(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Compare two "YYYY-MM-DD" strings */
export function dateStringCompare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Return all calendar days (as "YYYY-MM-DD") to display for a given month,
 * padded to full weeks (Sun–Sat).
 */
export function getCalendarDays(year: number, month: number): string[] {
  // month is 0-based (Jan = 0)
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const days: string[] = [];

  // Pad start: days from previous month
  const startPad = firstDay.getDay(); // 0=Sun
  for (let i = startPad - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    days.push(toDateString(d));
  }

  // Days in current month
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(toDateString(new Date(year, month, d)));
  }

  // Pad end: days from next month to fill to a multiple of 7
  const endPad = 6 - lastDay.getDay(); // 0=Sun, 6=Sat
  for (let i = 1; i <= endPad; i++) {
    days.push(toDateString(new Date(year, month + 1, i)));
  }

  return days;
}

/**
 * Given a list of chores and completions, return all occurrences that fall
 * within the set of displayed calendar days.
 */
export function getOccurrencesForDays(
  chores: Chore[],
  completions: ChoreCompletion[],
  days: string[]
): Map<string, ChoreOccurrence[]> {
  const completionSet = new Set(
    completions.map((c) => `${c.choreId}|${c.date}`)
  );

  const minDay = days[0];
  const maxDay = days[days.length - 1];

  const map = new Map<string, ChoreOccurrence[]>();
  for (const day of days) map.set(day, []);

  for (const chore of chores) {
    const { type, interval, startDate, endDate } = chore.recurrence;

    if (type === 'none') {
      if (startDate >= minDay && startDate <= maxDay) {
        const entry = map.get(startDate);
        if (entry) {
          entry.push({
            chore,
            date: startDate,
            isCompleted: completionSet.has(`${chore.id}|${startDate}`),
          });
        }
      }
    } else if (type === 'daily') {
      const start = fromDateString(startDate);
      const end = endDate ? fromDateString(endDate) : null;

      // Walk from startDate forward by interval steps, stopping when past maxDay
      let current = new Date(start);
      while (true) {
        const dateStr = toDateString(current);
        if (dateStr > maxDay) break;
        if (end && dateStr > toDateString(end)) break;

        if (dateStr >= minDay) {
          const entry = map.get(dateStr);
          if (entry) {
            entry.push({
              chore,
              date: dateStr,
              isCompleted: completionSet.has(`${chore.id}|${dateStr}`),
            });
          }
        }

        // Advance by interval days
        current = new Date(
          current.getFullYear(),
          current.getMonth(),
          current.getDate() + interval
        );
      }
    }
  }

  return map;
}
