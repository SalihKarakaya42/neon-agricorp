import { create } from 'zustand';

export interface ResearchTech {
  id: string;
  level: number;
  isResearched: boolean;
}

export interface ResearchState {
  techs: ResearchTech[];
  timers: { [key: string]: number };
}

interface ResearchStoreState {
  researchState: ResearchState;

  // Setters / hydration
  setResearchState: (s: ResearchState) => void;
  hydrate: (s: { researchState?: ResearchState }) => void;

  // Mutations
  markResearched: (techId: string) => void;
  setTimer: (techId: string, remaining: number) => void;
  clearTimer: (techId: string) => void;
  tickResearch: (deltaSec: number) => string[];
  reset: () => void;

  // Queries
  isResearched: (techId: string) => boolean;
  getTech: (techId: string) => ResearchTech | undefined;
  getTimer: (techId: string) => number;
}

const INITIAL_RESEARCH: ResearchState = { techs: [], timers: {} };

export const useResearchStore = create<ResearchStoreState>((set, get) => ({
  researchState: INITIAL_RESEARCH,

  setResearchState: (s) =>
    set({
      researchState: { techs: [...s.techs], timers: { ...s.timers } },
    }),

  hydrate: (s) =>
    set((prev) => ({
      researchState: s.researchState ?? prev.researchState,
    })),

  markResearched: (techId) =>
    set((s) => {
      const techs = [...s.researchState.techs];
      const idx = techs.findIndex((t) => t.id === techId);
      if (idx >= 0) {
        techs[idx] = { ...techs[idx], isResearched: true };
      } else {
        techs.push({ id: techId, level: 1, isResearched: true });
      }
      const timers = { ...s.researchState.timers };
      delete timers[techId];
      return { researchState: { techs, timers } };
    }),

  setTimer: (techId, remaining) =>
    set((s) => ({
      researchState: {
        ...s.researchState,
        timers: { ...s.researchState.timers, [techId]: remaining },
      },
    })),

  clearTimer: (techId) =>
    set((s) => {
      const timers = { ...s.researchState.timers };
      delete timers[techId];
      return { researchState: { ...s.researchState, timers } };
    }),

  /**
   * Tüm aktif araştırma sayaçlarını delta saniye kadar azaltır.
   * Tamamlanan (süresi 0'a ulaşan veya altına düşen) tech id'lerini döner.
   * Yan etki: Tamamlanan tech'lerin isResearched=true ve level++ olarak işaretlenmesi.
   *
   * GameLoop.tsx merkezi tick içerisinden 1Hz'de çağrılır. Bu sayede
   * bileşen (ResearchSystem.tsx) bazlı setInterval ihtiyacı kalkar ve
   * su/enerji ile aynı delta-time mantığı uygulanır (sekme kapalıyken
   * catch-up desteği, tek bir global tick kaynağı).
   */
  tickResearch: (deltaSec) => {
    const completed: string[] = [];
    set((s) => {
      const timers = { ...s.researchState.timers };
      let changed = false;
      Object.entries(timers).forEach(([id, time]) => {
        if (time <= 0) return;
        const next = time - deltaSec;
        if (next <= 0) {
          delete timers[id];
          completed.push(id);
        } else {
          timers[id] = next;
        }
        changed = true;
      });
      if (!changed) return s;

      const techs = [...s.researchState.techs];
      completed.forEach((id) => {
        const idx = techs.findIndex((t) => t.id === id);
        if (idx >= 0) {
          techs[idx] = { ...techs[idx], isResearched: true, level: techs[idx].level + 1 };
        } else {
          techs.push({ id, level: 1, isResearched: true });
        }
      });

      return { researchState: { techs, timers } };
    });
    return completed;
  },

  reset: () => set({ researchState: INITIAL_RESEARCH }),

  isResearched: (techId) => {
    const tech = get().researchState.techs.find((t) => t.id === techId);
    return !!tech?.isResearched;
  },

  getTech: (techId) => get().researchState.techs.find((t) => t.id === techId),

  getTimer: (techId) => get().researchState.timers[techId] ?? 0,
}));
