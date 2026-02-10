import { create } from 'zustand';
import type { Trade } from '@/types/trade';
import type { ActiveAdapter } from '@/data/adapter';

interface TradeState {
    trades: Trade[];
    openPositions: Trade[];
    isLoading: boolean;
    error: string | null;
    activeAdapter: ActiveAdapter;
    setTrades: (trades: Trade[]) => void;
    setOpenPositions: (positions: Trade[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    setActiveAdapter: (adapter: ActiveAdapter) => void;
}

export const useTradeStore = create<TradeState>((set) => ({
    trades: [],
    openPositions: [],
    isLoading: false,
    error: null,
    activeAdapter: 'mock',
    setTrades: (trades) => set({ trades }),
    setOpenPositions: (positions) => set({ openPositions: positions }),
    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),
    setActiveAdapter: (activeAdapter) => set({ activeAdapter }),
}));
