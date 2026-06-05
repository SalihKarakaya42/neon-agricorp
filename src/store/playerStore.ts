import { create } from 'zustand';
import { INITIAL_CREDITS } from '../constants/gameConfig';
import {
  expForLevel,
  MAX_LEVEL,
} from '../constants/balance';

interface PlayerState {
  // Player core
  level: number;
  exp: number;
  credits: number;

  // Actions
  setLevel: (lvl: number) => void;
  setExp: (exp: number) => void;
  setCredits: (credits: number) => void;
  addCredits: (delta: number) => void;
  spendCredits: (amount: number) => boolean;
  gainExp: (amount: number) => void;
  hydrate: (s: Partial<Pick<PlayerState, 'level' | 'exp' | 'credits'>>) => void;
  resetPlayer: () => void;
}

const INITIAL_LEVEL = 1;
const INITIAL_EXP = 0;

export const usePlayerStore = create<PlayerState>((set, get) => ({
  level: INITIAL_LEVEL,
  exp: INITIAL_EXP,
  credits: INITIAL_CREDITS,

  setLevel: (lvl) => set({ level: lvl }),
  setExp: (exp) => set({ exp }),
  setCredits: (credits) => set({ credits: Math.max(0, credits) }),
  addCredits: (delta) => set((s) => ({ credits: Math.max(0, s.credits + delta) })),
  spendCredits: (amount) => {
    const current = get().credits;
    if (current < amount) return false;
    set({ credits: current - amount });
    return true;
  },

  gainExp: (amount) => {
    const state = get();
    let currentExp = Math.max(0, state.exp + amount);
    let currentLevel = state.level;

    while (currentLevel < MAX_LEVEL && currentExp >= expForLevel(currentLevel)) {
      currentExp -= expForLevel(currentLevel);
      currentLevel += 1;
    }

    set({ exp: currentExp, level: currentLevel });
  },

  hydrate: (s) =>
    set((prev) => ({
      level: s.level ?? prev.level,
      exp: s.exp ?? prev.exp,
      credits: s.credits ?? prev.credits,
    })),

  resetPlayer: () =>
    set({ level: INITIAL_LEVEL, exp: INITIAL_EXP, credits: INITIAL_CREDITS }),
}));
