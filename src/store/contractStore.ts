import { create } from 'zustand';
import { TIER_CONTRACTS, Contract } from '../constants/contractsData';
import { CONTRACT_COOLDOWN_MS } from '../constants/gameConfig';
import { usePlayerStore } from './playerStore';
import { useInventoryStore } from './inventoryStore';
import { useUIStore } from './uiStore';

export interface ContractStateV2 {
  active: Contract | null;
  completedCount: number;
  expiresAt: number | null;
  /** Son kontratın tamamlandığı zaman (epoch ms). Yeni kontrat için cooldown hesaplamasında kullanılır. */
  lastContractCompletedAt: number | null;
}

interface ContractStoreState {
  contractState: ContractStateV2;

  setContractState: (s: ContractStateV2) => void;
  /** Mevcut kontratı tamamla ve cooldown'ı başlat. */
  completeContract: (creditsGained: number, expGained: number, contractResources: Record<string, number>) => void;
  /** Yeni bir kontrat oluştur (eğer cooldown bittiyse). */
  generateContract: () => void;
  hydrate: (s: { contractState?: ContractStateV2 }) => void;
  reset: () => void;
}

const INITIAL_CONTRACT: ContractStateV2 = {
  active: null,
  completedCount: 0,
  expiresAt: null,
  lastContractCompletedAt: null,
};

export const useContractStore = create<ContractStoreState>((set, get) => ({
  contractState: INITIAL_CONTRACT,

  setContractState: (s) => set({ contractState: { ...s } }),

  completeContract: (creditsGained, expGained, contractResources) => {
    const { addCredits, gainExp } = usePlayerStore.getState();
    const { removeItem } = useInventoryStore.getState();
    const { notify } = useUIStore.getState();

    addCredits(creditsGained);
    gainExp(expGained);
    Object.entries(contractResources).forEach(([resource, amount]) => {
      removeItem(resource, amount);
    });

    set((state) => ({
      contractState: {
        ...state.contractState,
        active: null,
        completedCount: state.contractState.completedCount + 1,
        expiresAt: null,
        lastContractCompletedAt: Date.now(), // Cooldown'ı başlat
      },
    }));
    notify('Kontrat başarıyla tamamlandı!', 'success');
  },

  generateContract: () => {
    const { contractState } = get();

    // Cooldown kontrolü
    if (contractState.lastContractCompletedAt !== null &&
        Date.now() < contractState.lastContractCompletedAt + CONTRACT_COOLDOWN_MS) {
      return;
    }

    if (contractState.active) {
      return;
    }

    const tier = Math.min(3, Math.floor(contractState.completedCount / 3) + 1);
    const availableContracts = TIER_CONTRACTS[tier] || TIER_CONTRACTS[1];

    const pick = availableContracts[Math.floor(Math.random() * availableContracts.length)];

    set((state) => ({
      contractState: {
        ...state.contractState,
        active: { ...pick },
        expiresAt: Date.now() + pick.timeLimit * 1000,
      },
    }));
  },

  hydrate: (s) =>
    set((prev) => ({ contractState: s.contractState ?? prev.contractState })),

  reset: () => set({ contractState: INITIAL_CONTRACT }),
}));
