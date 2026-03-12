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

export interface MarketState {
  entryOrder: string[];
  entries: Record<string, MarketEntry>;
}

export interface MarketActions {
  applySnapshot: (entries: MarketEntry[]) => void;
  applyUpdates: (entries: MarketEntry[]) => void;
}

export type MarketStore = MarketState & MarketActions;

const initialState: MarketState = {
  entryOrder: [],
  entries: {},
};

export function createMarketStore() {
  return createStore<MarketStore>()((set) => ({
    ...initialState,

    applySnapshot(entries) {
      const entryOrder = entries.map((e) => e.id);
      const entriesMap: Record<string, MarketEntry> = {};
      for (const e of entries) {
        entriesMap[e.id] = e;
      }
      set({ entryOrder, entries: entriesMap });
    },

    applyUpdates(updates) {
      if (updates.length === 0) return;
      set((state) => {
        const nextEntries = { ...state.entries };
        for (const entry of updates) {
          nextEntries[entry.id] = entry;
        }
        return { ...state, entries: nextEntries };
      });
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
