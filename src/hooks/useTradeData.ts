'use client';

import { useEffect, useMemo } from 'react';
import { useTradeStore } from '@/store/trade-store';
import { useFilterStore } from '@/store/filter-store';
import { mockAdapter } from '@/data/mock-adapter';
import type { Trade } from '@/types/trade';

export function useTradeData() {
    const { trades, isLoading, error, setTrades, setLoading, setError } = useTradeStore();
    const filters = useFilterStore();

    useEffect(() => {
        async function loadTrades() {
            if (trades.length > 0) return;
            setLoading(true);
            try {
                const data = await mockAdapter.fetchTrades();
                setTrades(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load trades');
            } finally {
                setLoading(false);
            }
        }
        loadTrades();
    }, [trades.length, setTrades, setLoading, setError]);

    const filteredTrades = useMemo(() => {
        return trades.filter((trade: Trade) => {
            if (filters.dateRange.start && trade.entryTimestamp < filters.dateRange.start) return false;
            if (filters.dateRange.end && trade.entryTimestamp > filters.dateRange.end) return false;
            if (filters.symbols.length > 0 && !filters.symbols.includes(trade.symbol)) return false;
            if (filters.direction && trade.direction !== filters.direction) return false;
            if (filters.orderType && trade.orderType !== filters.orderType) return false;
            if (filters.marketType && trade.marketType !== filters.marketType) return false;
            return true;
        });
    }, [trades, filters]);

    const closedTrades = useMemo(() =>
        filteredTrades.filter((t) => t.status !== 'open'),
        [filteredTrades]
    );

    return {
        trades: filteredTrades,
        closedTrades,
        allTrades: trades,
        isLoading,
        error,
    };
}
