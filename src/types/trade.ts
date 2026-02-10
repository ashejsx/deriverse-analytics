export type TradeDirection = 'long' | 'short';
export type TradeStatus = 'open' | 'closed' | 'liquidated';
export type OrderType = 'market' | 'limit' | 'stop_market' | 'stop_limit';
export type MarketType = 'spot' | 'perpetual';

export interface TradeFees {
    entry: number;
    exit: number;
    funding: number;
    total: number;
}

export interface Trade {
    id: string;
    symbol: string;
    marketType: MarketType;
    direction: TradeDirection;
    status: TradeStatus;
    orderType: OrderType;
    entryPrice: number;
    exitPrice: number | null;
    size: number;
    leverage: number;
    entryTimestamp: number;
    exitTimestamp: number | null;
    realizedPnl: number;
    unrealizedPnl: number;
    fees: TradeFees;
    liquidationPrice: number | null;
    txSignature: string;
}

export interface TradeWithJournal extends Trade {
    notes: string;
    tags: string[];
    rating: number | null;
}
