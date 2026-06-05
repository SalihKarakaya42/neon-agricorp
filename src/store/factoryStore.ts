import { create } from 'zustand';
import { FactoryJobSnapshot } from '../saveService';

interface FactoryState {
  jobs: FactoryJobSnapshot[];
  setJobs: (jobs: FactoryJobSnapshot[]) => void;
  addJob: (job: FactoryJobSnapshot) => void;
  removeJob: (id: string) => void;
}

export const useFactoryStore = create<FactoryState>((set) => ({
  jobs: [],
  setJobs: (jobs) => set({ jobs }),
  addJob: (job) => set((s) => ({ jobs: [...s.jobs, job] })),
  removeJob: (id) => set((s) => ({ jobs: s.jobs.filter(j => j.id !== id) })),
}));
