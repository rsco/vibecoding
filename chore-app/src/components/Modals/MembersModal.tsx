import { useState } from 'react';
import type { Member } from '../../types';
import { Modal } from '../UI/Modal';
import { Button } from '../UI/Button';

const PRESET_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#3b82f6', // blue
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#14b8a6', // teal
];

function newId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

interface MembersModalProps {
  members: Member[];
  onAdd: (member: Member) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}

export function MembersModal({ members, onAdd, onRemove, onClose }: MembersModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);

  function handleAdd() {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd({ id: newId(), name: trimmed, color });
    setName('');
    // Rotate to next preset color for convenience
    const idx = PRESET_COLORS.indexOf(color);
    setColor(PRESET_COLORS[(idx + 1) % PRESET_COLORS.length]);
  }

  return (
    <Modal
      title="Manage Team Members"
      onClose={onClose}
      footer={<Button variant="secondary" size="md" onClick={onClose}>Done</Button>}
    >
      <div className="space-y-4">
        {/* Add member form */}
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); }}
              placeholder="e.g. Alice"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Color</label>
            <div className="flex gap-1 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    color === c ? 'border-gray-800 scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>
          <Button variant="primary" size="md" onClick={handleAdd} disabled={!name.trim()}>
            Add
          </Button>
        </div>

        {/* Member list */}
        {members.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">No team members yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-2.5">
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                  style={{ backgroundColor: m.color }}
                >
                  {m.name.charAt(0).toUpperCase()}
                </span>
                <span className="flex-1 text-sm font-medium text-gray-800">{m.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(m.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
