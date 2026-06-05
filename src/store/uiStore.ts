import { create } from 'zustand';

export type ToastType = 'success' | 'alert' | 'info';

export interface ToastNotification {
  text: string;
  type: ToastType;
}

export type TabId = 'farm' | 'factory' | 'research' | 'market' | 'system';

interface UIStoreState {
  activeTab: TabId;
  resourceDashboardOpen: boolean;
  notification: ToastNotification | null;

  setActiveTab: (tab: TabId) => void;
  toggleResourceDashboard: (open?: boolean) => void;
  setNotification: (n: ToastNotification | null) => void;
  notify: (text: string, type?: ToastType, durationMs?: number) => void;
}

const TOAST_DEFAULT_DURATION = 4000;

export const useUIStore = create<UIStoreState>((set, get) => ({
  activeTab: 'farm',
  resourceDashboardOpen: false,
  notification: null,

  setActiveTab: (tab) => set({ activeTab: tab }),

  toggleResourceDashboard: (open) =>
    set((s) => ({
      resourceDashboardOpen: open ?? !s.resourceDashboardOpen,
    })),

  setNotification: (n) => set({ notification: n }),

  notify: (text, type = 'info', durationMs = TOAST_DEFAULT_DURATION) => {
    set({ notification: { text, type } });
    setTimeout(() => {
      const current = get().notification;
      if (current && current.text === text && current.type === type) {
        set({ notification: null });
      }
    }, durationMs);
  },
}));
