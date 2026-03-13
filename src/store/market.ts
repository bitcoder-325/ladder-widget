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

export interface MarketState {
  entryOrder: string[];
  entries: Record<string, MarketEntry>;
  /** Ids that were in the last WS update batch. Kept separate so we only replace entry objects for updated ids (avoids re-renders for unchanged rows). */
  lastUpdatedIds: Set<string>;
  /** Previous bids/asks for each id that was in the last update batch (so UI can derive flash direction without effects). */
  lastUpdatePrev: Record<string, PrevValues>;
}

export interface MarketActions {
  applySnapshot: (entries: MarketEntry[]) => void;
  applyUpdates: (entries: MarketEntry[]) => void;
}

export type MarketStore = MarketState & MarketActions;

const initialState: MarketState = {
  entryOrder: [],
  entries: {},
  lastUpdatedIds: new Set<string>(),
  lastUpdatePrev: {},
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
