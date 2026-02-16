import type { Trade } from '@/types/trade';
import type { DataAdapter } from './adapter';

export const solanaAdapter: DataAdapter = {
    name: 'solana',

    async isConnected() {
        try {
            const rpcUrl = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com';
            const response = await fetch(rpcUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    jsonrpc: '2.0',
                    id: 1,
                    method: 'getHealth',
                }),
            });
            if (!response.ok) return false;
            const data = await response.json();
            return data.result === 'ok';
        } catch {
            return false;
        }
    },

    async fetchTrades(walletAddress?: string): Promise<Trade[]> {
        if (!walletAddress) return [];

        try {
            const programId = process.env.NEXT_PUBLIC_DERIVERSE_PROGRAM_ID;
            if (!programId) {
                console.warn('[Solana Adapter] Deriverse program ID not configured');
                return [];
            }

            const rpcUrl = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com';
            const response = await fetch(rpcUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    jsonrpc: '2.0',
                    id: 1,
                    method: 'getProgramAccounts',
                    params: [
                        programId,
                        {
                            encoding: 'base64',
                            filters: [
                                { memcmp: { offset: 8, bytes: walletAddress } },
                            ],
                        },
                    ],
                }),
            });

            if (!response.ok) {
                console.error(`[Solana Adapter] RPC returned HTTP ${response.status}`);
                return [];
            }

            const data = await response.json();

            if (data.error) {
                console.error('[Solana Adapter] RPC error:', data.error.message ?? data.error);
                return [];
            }

            if (!Array.isArray(data.result) || data.result.length === 0) {
                console.warn('[Solana Adapter] No Deriverse accounts found for wallet');
                return [];
            }

            // TODO: deserialize accounts once Deriverse publishes their IDL
            return [];
        } catch (error) {
            console.error('[Solana Adapter] Failed to fetch trades:', error);
            return [];
        }
    },

    async fetchOpenPositions(walletAddress?: string): Promise<Trade[]> {
        if (!walletAddress) return [];
        return [];
    },
};
