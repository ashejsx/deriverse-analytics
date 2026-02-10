'use client';

import { useFilterStore } from '@/store/filter-store';
import { SYMBOLS } from '@/data/mock/symbols';
import { X, Filter } from 'lucide-react';
import type { TradeDirection } from '@/types/trade';

export function TradeFilters() {
    const {
        symbols,
        direction,
        searchQuery,
        setSymbols,
        setDirection,
        setSearchQuery,
        clearFilters,
    } = useFilterStore();

    const hasFilters = symbols.length > 0 || direction !== null || searchQuery.length > 0;

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
                {/* Search */}
                <input
                    type="text"
                    placeholder="Search symbols..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] w-48"
                />

                {/* Direction filter */}
                <div className="flex items-center gap-1" role="group">
                    {([null, 'long', 'short'] as const).map((dir) => (
                        <button
                            key={dir ?? 'all'}
                            onClick={() => setDirection(dir as TradeDirection | null)}
                            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${direction === dir
                                    ? dir === 'long'
                                        ? 'bg-[var(--profit)]/10 border-[var(--profit)]/30 text-[var(--profit)]'
                                        : dir === 'short'
                                            ? 'bg-[var(--loss)]/10 border-[var(--loss)]/30 text-[var(--loss)]'
                                            : 'bg-[var(--accent)]/10 border-[var(--accent)]/30 text-[var(--accent)]'
                                    : 'bg-[var(--bg-tertiary)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                                }`}
                        >
                            {dir === null ? 'All' : dir.toUpperCase()}
                        </button>
                    ))}
                </div>

                {/* Symbol pills */}
                <div className="flex items-center gap-1 flex-wrap">
                    {SYMBOLS.map((s) => (
                        <button
                            key={s.symbol}
                            onClick={() => {
                                if (symbols.includes(s.symbol)) {
                                    setSymbols(symbols.filter((sym) => sym !== s.symbol));
                                } else {
                                    setSymbols([...symbols, s.symbol]);
                                }
                            }}
                            className={`px-2.5 py-1.5 text-xs rounded-lg border transition-colors ${symbols.includes(s.symbol)
                                    ? 'bg-[var(--accent)]/10 border-[var(--accent)]/30 text-[var(--accent)]'
                                    : 'bg-[var(--bg-tertiary)] border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                                }`}
                        >
                            {s.symbol}
                        </button>
                    ))}
                </div>

                {/* Clear */}
                {hasFilters && (
                    <button
                        onClick={clearFilters}
                        className="flex items-center gap-1 px-3 py-2 text-xs text-[var(--loss)] hover:bg-[var(--loss)]/10 rounded-lg transition-colors"
                    >
                        <X size={14} />
                        Clear
                    </button>
                )}
            </div>
        </div>
    );
}
