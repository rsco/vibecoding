import { useState } from 'react';
import type { Chore } from './types';
import { useAppState } from './hooks/useAppState';
import { MonthView } from './components/Calendar/MonthView';
import { ChoreModal } from './components/Modals/ChoreModal';
import { MembersModal } from './components/Modals/MembersModal';
import { Button } from './components/UI/Button';

type ModalState =
  | { kind: 'none' }
  | { kind: 'members' }
  | { kind: 'addChore' }
  | { kind: 'editChore'; chore: Chore };

export default function App() {
  const { state, addMember, removeMember, addChore, editChore, removeChore, toggleCompletion } =
    useAppState();

  const [modal, setModal] = useState<ModalState>({ kind: 'none' });

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 shrink-0">
        <h1 className="text-xl font-bold text-gray-900 flex-1">Office Chores</h1>
        <Button variant="secondary" size="md" onClick={() => setModal({ kind: 'members' })}>
          Manage Members
        </Button>
        <Button variant="primary" size="md" onClick={() => setModal({ kind: 'addChore' })}>
          + Chore
        </Button>
      </header>

      {/* Calendar */}
      <main className="flex-1 overflow-hidden flex flex-col">
        <MonthView
          chores={state.chores}
          completions={state.completions}
          members={state.members}
          onToggleCompletion={toggleCompletion}
        />
      </main>

      {/* Modals */}
      {modal.kind === 'members' && (
        <MembersModal
          members={state.members}
          onAdd={addMember}
          onRemove={removeMember}
          onClose={() => setModal({ kind: 'none' })}
        />
      )}

      {modal.kind === 'addChore' && (
        <ChoreModal
          members={state.members}
          onSave={addChore}
          onClose={() => setModal({ kind: 'none' })}
        />
      )}

      {modal.kind === 'editChore' && (
        <ChoreModal
          chore={modal.chore}
          members={state.members}
          onSave={editChore}
          onDelete={removeChore}
          onClose={() => setModal({ kind: 'none' })}
        />
      )}
    </div>
  );
}
