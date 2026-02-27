import type { ChoreOccurrence, Member } from '../../types';

interface ChoreChipProps {
  occurrence: ChoreOccurrence;
  member: Member | undefined;
  onToggle: () => void;
}

export function ChoreChip({ occurrence, member, onToggle }: ChoreChipProps) {
  const color = member?.color ?? '#9ca3af'; // gray-400 fallback

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      title={`${occurrence.chore.title}${member ? ` — ${member.name}` : ' — Unassigned'}\nClick to ${occurrence.isCompleted ? 'undo' : 'mark complete'}`}
      className={`w-full text-left text-xs rounded px-1.5 py-0.5 mb-0.5 flex items-center gap-1 border-l-2 transition-opacity
        ${occurrence.isCompleted
          ? 'bg-gray-100 text-gray-400 line-through opacity-60'
          : 'bg-white text-gray-700 hover:bg-gray-50'
        }`}
      style={{ borderLeftColor: color }}
    >
      <span className="truncate">{occurrence.chore.title}</span>
      {member && (
        <span
          className="ml-auto shrink-0 w-3.5 h-3.5 rounded-full text-white flex items-center justify-center text-[8px] font-bold"
          style={{ backgroundColor: color }}
        >
          {member.name.charAt(0).toUpperCase()}
        </span>
      )}
    </button>
  );
}
