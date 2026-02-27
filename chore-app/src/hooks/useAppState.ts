import { useEffect, useReducer } from 'react';
import type { AppState, Member, Chore, ChoreCompletion } from '../types';
import { loadState, saveState } from '../utils/storage';

type Action =
  | { type: 'ADD_MEMBER'; member: Member }
  | { type: 'REMOVE_MEMBER'; id: string }
  | { type: 'ADD_CHORE'; chore: Chore }
  | { type: 'EDIT_CHORE'; chore: Chore }
  | { type: 'REMOVE_CHORE'; id: string }
  | { type: 'TOGGLE_COMPLETION'; choreId: string; date: string };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_MEMBER':
      return { ...state, members: [...state.members, action.member] };

    case 'REMOVE_MEMBER':
      return {
        ...state,
        members: state.members.filter((m) => m.id !== action.id),
        chores: state.chores.map((c) =>
          c.assigneeId === action.id ? { ...c, assigneeId: null } : c
        ),
      };

    case 'ADD_CHORE':
      return { ...state, chores: [...state.chores, action.chore] };

    case 'EDIT_CHORE':
      return {
        ...state,
        chores: state.chores.map((c) =>
          c.id === action.chore.id ? action.chore : c
        ),
      };

    case 'REMOVE_CHORE':
      return {
        ...state,
        chores: state.chores.filter((c) => c.id !== action.id),
        completions: state.completions.filter((cc) => cc.choreId !== action.id),
      };

    case 'TOGGLE_COMPLETION': {
      const key = (c: ChoreCompletion) =>
        c.choreId === action.choreId && c.date === action.date;
      const exists = state.completions.some(key);
      return {
        ...state,
        completions: exists
          ? state.completions.filter((c) => !key(c))
          : [...state.completions, { choreId: action.choreId, date: action.date }],
      };
    }

    default:
      return state;
  }
}

export function useAppState() {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  return {
    state,
    addMember: (member: Member) => dispatch({ type: 'ADD_MEMBER', member }),
    removeMember: (id: string) => dispatch({ type: 'REMOVE_MEMBER', id }),
    addChore: (chore: Chore) => dispatch({ type: 'ADD_CHORE', chore }),
    editChore: (chore: Chore) => dispatch({ type: 'EDIT_CHORE', chore }),
    removeChore: (id: string) => dispatch({ type: 'REMOVE_CHORE', id }),
    toggleCompletion: (choreId: string, date: string) =>
      dispatch({ type: 'TOGGLE_COMPLETION', choreId, date }),
  };
}
