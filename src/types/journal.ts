export type TradeMood = 'confident' | 'neutral' | 'anxious' | 'fomo' | 'revenge';

export interface JournalEntry {
    id: string;
    tradeId: string;
    notes: string;
    tags: string[];
    rating: number | null;
    mood: TradeMood;
    createdAt: number;
    updatedAt: number;
}

export interface TradeTag {
    id: string;
    label: string;
    color: string;
    count: number;
}

export const DEFAULT_TAGS: TradeTag[] = [
    { id: 'breakout', label: 'Breakout', color: '#6366f1', count: 0 },
    { id: 'pullback', label: 'Pullback', color: '#8b5cf6', count: 0 },
    { id: 'reversal', label: 'Reversal', color: '#a78bfa', count: 0 },
    { id: 'range_play', label: 'Range Play', color: '#c4b5fd', count: 0 },
    { id: 'fomo', label: 'FOMO', color: '#ef4444', count: 0 },
    { id: 'revenge_trade', label: 'Revenge Trade', color: '#dc2626', count: 0 },
    { id: 'oversized', label: 'Oversized', color: '#f59e0b', count: 0 },
    { id: 'early_exit', label: 'Early Exit', color: '#f97316', count: 0 },
    { id: 'planned_entry', label: 'Planned Entry', color: '#22c55e', count: 0 },
    { id: 'good_rr', label: 'Good R:R', color: '#16a34a', count: 0 },
    { id: 'followed_plan', label: 'Followed Plan', color: '#10b981', count: 0 },
];
