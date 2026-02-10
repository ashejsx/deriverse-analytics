export interface SolanaConfig {
    rpcUrl: string;
    wsUrl: string;
    network: 'devnet' | 'mainnet-beta';
    programId: string;
}

export interface DeriverseAccount {
    authority: string;
    balance: number;
    positions: DeriversePosition[];
}

export interface DeriversePosition {
    market: string;
    side: 'long' | 'short';
    size: number;
    entryPrice: number;
    markPrice: number;
    leverage: number;
    unrealizedPnl: number;
    liquidationPrice: number;
}
