import { useState } from 'react';
import type { Chore, Member } from '../../types';
import { Modal } from '../UI/Modal';
import { Button } from '../UI/Button';
import { toDateString } from '../../utils/calendar';

interface ChoreModalProps {
  chore?: Chore; // undefined = add mode
  members: Member[];
  onSave: (chore: Chore) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

function newId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function ChoreModal({ chore, members, onSave, onDelete, onClose }: ChoreModalProps) {
  const isEdit = chore !== undefined;
  const today = toDateString(new Date());

  const [title, setTitle] = useState(chore?.title ?? '');
  const [assigneeId, setAssigneeId] = useState<string | null>(chore?.assigneeId ?? null);
  const [recurrenceType, setRecurrenceType] = useState<'none' | 'daily'>(
    chore?.recurrence.type ?? 'none'
  );
  const [interval, setInterval] = useState(chore?.recurrence.interval ?? 1);
  const [startDate, setStartDate] = useState(chore?.recurrence.startDate ?? today);
  const [endDate, setEndDate] = useState(chore?.recurrence.endDate ?? '');

  function handleSave() {
    if (!title.trim()) return;
    const saved: Chore = {
      id: chore?.id ?? newId(),
      title: title.trim(),
      assigneeId,
      recurrence: {
        type: recurrenceType,
        interval: recurrenceType === 'daily' ? Math.max(1, interval) : 1,
        startDate,
        ...(endDate ? { endDate } : {}),
      },
    };
    onSave(saved);
    onClose();
  }

  return (
    <Modal
      title={isEdit ? 'Edit Chore' : 'Add Chore'}
      onClose={onClose}
      footer={
        <>
          {isEdit && onDelete && (
            <Button
              variant="danger"
              size="md"
              onClick={() => { onDelete(chore!.id); onClose(); }}
              className="mr-auto"
            >
              Delete
            </Button>
          )}
          <Button variant="secondary" size="md" onClick={onClose}>Cancel</Button>
          <Button variant="primary" size="md" onClick={handleSave} disabled={!title.trim()}>
            {isEdit ? 'Save' : 'Add'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
            placeholder="e.g. Vacuum living room"
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        </div>

        {/* Assignee */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
          <select
            value={assigneeId ?? ''}
            onChange={(e) => setAssigneeId(e.target.value || null)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Unassigned</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        {/* Recurrence type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Recurrence</label>
          <div className="flex gap-3">
            <label className="flex items-center gap-1.5 text-sm cursor-pointer">
              <input
                type="radio"
                name="recType"
                checked={recurrenceType === 'none'}
                onChange={() => setRecurrenceType('none')}
              />
              One-off
            </label>
            <label className="flex items-center gap-1.5 text-sm cursor-pointer">
              <input
                type="radio"
                name="recType"
                checked={recurrenceType === 'daily'}
                onChange={() => setRecurrenceType('daily')}
              />
              Repeating
            </label>
          </div>
        </div>

        {/* Interval (only for daily) */}
        {recurrenceType === 'daily' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Every&nbsp;
              <input
                type="number"
                min={1}
                max={365}
                value={interval}
                onChange={(e) => setInterval(Number(e.target.value))}
                className="w-16 border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              &nbsp;day{interval !== 1 ? 's' : ''}
            </label>
          </div>
        )}

        {/* Start date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {recurrenceType === 'none' ? 'Date' : 'Start date'}
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* End date (only for daily) */}
        {recurrenceType === 'daily' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End date <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
