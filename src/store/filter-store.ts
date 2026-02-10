import { create } from 'zustand';
import type { TradeDirection, OrderType, MarketType } from '@/types/trade';

interface FilterState {
    dateRange: { start: number | null; end: number | null };
    symbols: string[];
    direction: TradeDirection | null;
    orderType: OrderType | null;
    marketType: MarketType | null;
    searchQuery: string;
    setDateRange: (range: { start: number | null; end: number | null }) => void;
    setSymbols: (symbols: string[]) => void;
    setDirection: (direction: TradeDirection | null) => void;
    setOrderType: (orderType: OrderType | null) => void;
    setMarketType: (marketType: MarketType | null) => void;
    setSearchQuery: (query: string) => void;
    clearFilters: () => void;
}

const defaultFilters = {
    dateRange: { start: null, end: null } as { start: number | null; end: number | null },
    symbols: [] as string[],
    direction: null as TradeDirection | null,
    orderType: null as OrderType | null,
    marketType: null as MarketType | null,
    searchQuery: '',
};

export const useFilterStore = create<FilterState>((set) => ({
    ...defaultFilters,
    setDateRange: (dateRange) => set({ dateRange }),
    setSymbols: (symbols) => set({ symbols }),
    setDirection: (direction) => set({ direction }),
    setOrderType: (orderType) => set({ orderType }),
    setMarketType: (marketType) => set({ marketType }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    clearFilters: () => set(defaultFilters),
}));
