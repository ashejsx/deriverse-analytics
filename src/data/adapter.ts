import type { Trade } from '@/types/trade';

export interface DataAdapter {
    name: string;
    isConnected(): Promise<boolean>;
    fetchTrades(walletAddress?: string): Promise<Trade[]>;
    fetchOpenPositions(walletAddress?: string): Promise<Trade[]>;
}

export type ActiveAdapter = 'solana' | 'mock';
