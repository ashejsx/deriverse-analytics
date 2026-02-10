import type { OrderType } from './trade';

export interface PortfolioMetrics {
    totalPnl: number;
    totalPnlPercent: number;
    winRate: number;
    lossRate: number;
    totalTrades: number;
    winningTrades: number;
    losingTrades: number;
    avgWin: number;
    avgLoss: number;
    largestWin: number;
    largestLoss: number;
    profitFactor: number;
    avgTradeDuration: number;
    longShortRatio: number;
    totalVolume: number;
    totalFees: number;
    maxDrawdown: number;
    maxDrawdownPercent: number;
    sharpeRatio: number;
    riskHealthScore: number;
}

export interface TimePerformance {
    period: string;
    pnl: number;
    tradeCount: number;
    winRate: number;
}

export interface DrawdownPoint {
    timestamp: number;
    equity: number;
    drawdown: number;
    drawdownPercent: number;
}

export interface PnlDataPoint {
    timestamp: number;
    cumulativePnl: number;
    dailyPnl: number;
}

export interface FeeBreakdown {
    entryFees: number;
    exitFees: number;
    fundingFees: number;
    totalFees: number;
    feesBySymbol: Record<string, number>;
    feesByOrderType: Record<OrderType, number>;
}
