import type { Trade } from '@/types/trade';
import type { DataAdapter } from './adapter';
import { generateMockTrades } from './mock/generator';

let cachedTrades: Trade[] | null = null;

export const mockAdapter: DataAdapter = {
    name: 'mock',

    async isConnected() {
        return true;
    },

    async fetchTrades() {
        if (!cachedTrades) {
            cachedTrades = generateMockTrades();
        }
        return cachedTrades;
    },

    async fetchOpenPositions() {
        return [];
    },
};
