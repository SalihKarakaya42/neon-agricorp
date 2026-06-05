import { create } from 'zustand';
import {
  POSSIBLE_EVENTS,
  EventDef,
  EVENT_INTERVAL_MIN_MS,
  EVENT_INTERVAL_MAX_MS,
} from '../constants/gameConfig';

export type { EventDef };

export const getRandomInterval = (): number =>
  Math.floor(Math.random() * (EVENT_INTERVAL_MAX_MS - EVENT_INTERVAL_MIN_MS + 1)) + EVENT_INTERVAL_MIN_MS;

export interface ActiveEvent {
  name: string;
  desc: string;
  /** Kalan süre (saniye). 0 veya negatif olduğunda event biter. */
  duration: number;
  /** Event tipi (yararlı/zararlı) */
  beneficial: boolean;
  /** Event'in epoch ms cinsinden bitiş zamanı — delta-time düzeltmesi için */
  endTimeMs: number;
}

export interface EventNotification {
  name: string;
  description: string;
  beneficial: boolean;
}

interface EventStoreState {
  // Active event
  currentEvent: ActiveEvent | null;
  eventNotification: EventNotification | null;
  nextEventTime: number;

  // Draws (consumption reporting)
  farmEnergyDraw: number;
  farmWaterDraw: number;
  factoryEnergyDraw: number;
  eventEnergyDraw: number;
  eventWaterDraw: number;

  // Event mutations
  startEvent: (event: ActiveEvent) => void;
  /** Event süresini azalt. Date.now() ile delta-time düzeltmesi yapar. Returns true if event ended. */
  tickEventDuration: () => boolean;
  clearEvent: () => void;
  setNextEventTime: (t: number) => void;
  rollNextEvent: () => void;
  setEventNotification: (n: EventNotification | null) => void;

  // Draw reporters
  reportFarmEnergy: (draw: number) => void;
  reportFarmWater: (draw: number) => void;
  reportFactoryEnergy: (draw: number) => void;

  // Reset
  reset: () => void;
}

const INITIAL_NEXT_EVENT_TIME = (): number => Date.now() + getRandomInterval();

/** Event tanım listesini dışa aktar (component'lerde kullanım için) */
export const possibleEvents: EventDef[] = POSSIBLE_EVENTS;

export const useEventStore = create<EventStoreState>((set, get) => ({
  currentEvent: null,
  eventNotification: null,
  nextEventTime: INITIAL_NEXT_EVENT_TIME(),

  farmEnergyDraw: 0,
  farmWaterDraw: 0,
  factoryEnergyDraw: 0,
  eventEnergyDraw: 0,
  eventWaterDraw: 0,

  startEvent: (event) => set({ currentEvent: event }),

  tickEventDuration: () => {
    const current = get().currentEvent;
    if (!current) return false;
    // Date.now() ile gerçek kalan süreyi hesapla (delta-time düzeltmesi)
    const remainingMs = current.endTimeMs - Date.now();
    const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
    if (remainingSec <= 0) {
      set({
        currentEvent: null,
        eventEnergyDraw: 0,
        eventWaterDraw: 0,
      });
      return true;
    }
    set({ currentEvent: { ...current, duration: remainingSec } });
    return false;
  },

  clearEvent: () =>
    set({
      currentEvent: null,
      eventEnergyDraw: 0,
      eventWaterDraw: 0,
    }),

  setNextEventTime: (t) => set({ nextEventTime: t }),
  rollNextEvent: () => set({ nextEventTime: Date.now() + getRandomInterval() }),

  setEventNotification: (n) => set({ eventNotification: n }),

  reportFarmEnergy: (draw) => set({ farmEnergyDraw: draw }),
  reportFarmWater: (draw) => set({ farmWaterDraw: draw }),
  reportFactoryEnergy: (draw) => set({ factoryEnergyDraw: draw }),

  reset: () =>
    set({
      currentEvent: null,
      eventNotification: null,
      nextEventTime: INITIAL_NEXT_EVENT_TIME(),
      farmEnergyDraw: 0,
      farmWaterDraw: 0,
      factoryEnergyDraw: 0,
      eventEnergyDraw: 0,
      eventWaterDraw: 0,
    }),
}));

// Selectors
export const selectTotalEnergyConsumption = (s: EventStoreState) =>
  s.farmEnergyDraw + s.factoryEnergyDraw + s.eventEnergyDraw;
export const selectTotalWaterConsumption = (s: EventStoreState) =>
  s.farmWaterDraw + s.eventWaterDraw;
