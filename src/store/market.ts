import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';

export interface MarketEntry {
  id: string;
  price: number;
  bids: number;
  asks: number;
}

export type WSMessage =
  | { type: 'snapshot'; data: MarketEntry[] }
  | { type: 'update'; data: MarketEntry[] };

// --- Store state ---

export interface PrevValues {
  bids: number;
  asks: number;
}

export type MarketModalType = 'bids' | 'asks';

export interface MarketModalState {
  entryId: string;
  type: MarketModalType;
}

export interface MarketState {
  entryOrder: string[];
  entries: Record<string, MarketEntry>;
  lastUpdatedIds: Set<string>;
  lastUpdatePrev: Record<string, PrevValues>;
  /** Open market modal: which entry and bids vs asks. Null when closed. In store so only modal subscribes and re-renders. */
  marketModal: MarketModalState | null;
}

export interface MarketActions {
  applySnapshot: (entries: MarketEntry[]) => void;
  applyUpdates: (entries: MarketEntry[]) => void;
  openBidsModal: (entryId: string) => void;
  openAsksModal: (entryId: string) => void;
  closeMarketModal: () => void;
}

export type MarketStore = MarketState & MarketActions;

const initialState: MarketState = {
  entryOrder: [],
  entries: {},
  lastUpdatedIds: new Set<string>(),
  lastUpdatePrev: {},
  marketModal: null,
};

export function createMarketStore() {
  return createStore<MarketStore>()((set) => ({
    ...initialState,

    applySnapshot(entries) {
      const entryOrder = entries.map((e) => e.id);
      const entriesMap: Record<string, MarketEntry> = {};
      for (const e of entries) {
        entriesMap[e.id] = { ...e };
      }
      set({
        entryOrder,
        entries: entriesMap,
        lastUpdatedIds: new Set<string>(),
        lastUpdatePrev: {},
      });
    },

    applyUpdates(updates) {
      if (updates.length === 0) return;
      set((state) => {
        const nextEntries = { ...state.entries };
        const nextPrev: Record<string, PrevValues> = {};
        for (const entry of updates) {
          const existing = state.entries[entry.id];
          if (existing) {
            nextPrev[entry.id] = { bids: existing.bids, asks: existing.asks };
          }
          nextEntries[entry.id] = { ...entry };
        }
        return {
          ...state,
          entries: nextEntries,
          lastUpdatedIds: new Set(updates.map((e) => e.id)),
          lastUpdatePrev: nextPrev,
        };
      });
    },

    openBidsModal(entryId) {
      set({ marketModal: { entryId, type: 'bids' } });
    },

    openAsksModal(entryId) {
      set({ marketModal: { entryId, type: 'asks' } });
    },

    closeMarketModal() {
      set({ marketModal: null });
    },
  }));
}

export const marketStore = createMarketStore();

export function selectEntryOrder(state: MarketStore): string[] {
  return state.entryOrder;
}

export function selectEntry(state: MarketStore, id: string): MarketEntry | undefined {
  return state.entries[id];
}

export function useMarketEntryOrder(): string[] {
  return useStore(marketStore, selectEntryOrder);
}

export function useMarketEntry(id: string): MarketEntry | undefined {
  return useStore(marketStore, (state) => selectEntry(state, id));
}

/** True if this id was in the last WS update batch. Subscribing to this re-renders every update cycle; avoid using in every row. */
export function useEntryIsUpdated(id: string): boolean {
  return useStore(marketStore, (state) => state.lastUpdatedIds.has(id));
}

/** Previous bids/asks for this id if it was in the last update batch; undefined otherwise. */
export function useEntryPrev(id: string): PrevValues | undefined {
  return useStore(marketStore, (state) => state.lastUpdatePrev[id]);
}

/** Only subscribe in MarketModal so only the modal re-renders when open/close. */
export function useMarketModal(): MarketModalState | null {
  return useStore(marketStore, (state) => state.marketModal);
}
