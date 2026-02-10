'use client';

import { useState, useMemo } from 'react';
import { useTradeData } from '@/hooks/useTradeData';
import { useJournalStore } from '@/store/journal-store';
import { Card, CardHeader } from '@/components/shared/Card';
import { formatCurrency, formatDateTime } from '@/lib/utils/format';
import { DEFAULT_TAGS } from '@/types/journal';
import type { JournalEntry, TradeMood } from '@/types/journal';
import {
    Plus,
    Save,
    Trash2,
    Star,
    Tag,
    BookOpen,
    Loader2,
    Smile,
    Meh,
    Frown,
    AlertTriangle,
    Zap,
} from 'lucide-react';

const MOODS: { value: TradeMood; icon: typeof Smile; label: string; color: string }[] = [
    { value: 'confident', icon: Zap, label: 'Confident', color: '#22c55e' },
    { value: 'neutral', icon: Meh, label: 'Neutral', color: '#64748b' },
    { value: 'anxious', icon: AlertTriangle, label: 'Anxious', color: '#f59e0b' },
    { value: 'fomo', icon: Smile, label: 'FOMO', color: '#f97316' },
    { value: 'revenge', icon: Frown, label: 'Revenge', color: '#ef4444' },
];

export default function JournalPage() {
    const { closedTrades, isLoading } = useTradeData();
    const { entries, addEntry, updateEntry, removeEntry } = useJournalStore();

    const [selectedTradeId, setSelectedTradeId] = useState<string | null>(null);
    const [notes, setNotes] = useState('');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [mood, setMood] = useState<TradeMood>('neutral');
    const [rating, setRating] = useState<number | null>(null);

    const recentTrades = useMemo(
        () => [...closedTrades].sort((a, b) => (b.exitTimestamp ?? 0) - (a.exitTimestamp ?? 0)).slice(0, 50),
        [closedTrades]
    );

    const existingEntry = useMemo(
        () => (selectedTradeId ? entries.find((e) => e.tradeId === selectedTradeId) : null),
        [entries, selectedTradeId]
    );

    const handleSelectTrade = (tradeId: string) => {
        setSelectedTradeId(tradeId);
        const entry = entries.find((e) => e.tradeId === tradeId);
        if (entry) {
            setNotes(entry.notes);
            setSelectedTags(entry.tags);
            setMood(entry.mood);
            setRating(entry.rating);
        } else {
            setNotes('');
            setSelectedTags([]);
            setMood('neutral');
            setRating(null);
        }
    };

    const handleSave = () => {
        if (!selectedTradeId) return;

        if (existingEntry) {
            updateEntry(existingEntry.id, {
                notes,
                tags: selectedTags,
                mood,
                rating,
            });
        } else {
            const entry: JournalEntry = {
                id: `j-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                tradeId: selectedTradeId,
                notes,
                tags: selectedTags,
                mood,
                rating,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            };
            addEntry(entry);
        }
    };

    const tagCounts = useMemo(() => {
        const counts: Record<string, number> = {};
        for (const entry of entries) {
            for (const tag of entry.tags) {
                counts[tag] = (counts[tag] ?? 0) + 1;
            }
        }
        return counts;
    }, [entries]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                    <Loader2 size={24} className="animate-spin" />
                    <span>Loading journal...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Trade Journal</h1>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                    Annotate trades with notes, tags, mood, and ratings to improve your edge
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Trade list */}
                <div className="lg:col-span-4">
                    <Card hover={false}>
                        <CardHeader title="Recent Trades" subtitle={`${recentTrades.length} trades`} />
                        <div className="max-h-[600px] overflow-y-auto">
                            {recentTrades.map((trade) => {
                                const hasEntry = entries.some((e) => e.tradeId === trade.id);
                                const isSelected = selectedTradeId === trade.id;

                                return (
                                    <button
                                        key={trade.id}
                                        onClick={() => handleSelectTrade(trade.id)}
                                        className={`w-full text-left px-5 py-3 border-b border-[var(--border)]/50 transition-colors ${isSelected
                                                ? 'bg-[var(--accent-muted)]'
                                                : 'hover:bg-[var(--bg-tertiary)]'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-[var(--text-primary)]">
                                                    {trade.symbol}
                                                </span>
                                                <span
                                                    className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${trade.direction === 'long'
                                                            ? 'bg-[var(--profit)]/10 text-[var(--profit)]'
                                                            : 'bg-[var(--loss)]/10 text-[var(--loss)]'
                                                        }`}
                                                >
                                                    {trade.direction.toUpperCase()}
                                                </span>
                                                {hasEntry && (
                                                    <BookOpen size={12} className="text-[var(--accent)]" />
                                                )}
                                            </div>
                                            <span
                                                className={`text-sm font-mono-nums ${trade.realizedPnl >= 0 ? 'text-[var(--profit)]' : 'text-[var(--loss)]'
                                                    }`}
                                            >
                                                {trade.realizedPnl >= 0 ? '+' : ''}
                                                {formatCurrency(trade.realizedPnl)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-[var(--text-muted)] mt-1">
                                            {formatDateTime(trade.entryTimestamp)}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </Card>
                </div>

                {/* Editor */}
                <div className="lg:col-span-5">
                    <Card hover={false}>
                        <CardHeader
                            title={selectedTradeId ? (existingEntry ? 'Edit Entry' : 'New Entry') : 'Select a trade'}
                            action={
                                selectedTradeId && (
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={handleSave}
                                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-opacity"
                                        >
                                            <Save size={14} />
                                            Save
                                        </button>
                                        {existingEntry && (
                                            <button
                                                onClick={() => {
                                                    removeEntry(existingEntry.id);
                                                    setNotes('');
                                                    setSelectedTags([]);
                                                    setMood('neutral');
                                                    setRating(null);
                                                }}
                                                className="p-1.5 text-[var(--loss)] hover:bg-[var(--loss)]/10 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                )
                            }
                        />
                        <div className="px-5 pb-5 space-y-4">
                            {selectedTradeId ? (
                                <>
                                    {/* Notes */}
                                    <div>
                                        <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider mb-2 block">
                                            Notes
                                        </label>
                                        <textarea
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            placeholder="What was your thesis? What went right or wrong?"
                                            className="w-full h-32 px-3 py-2 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] resize-none"
                                        />
                                    </div>

                                    {/* Mood */}
                                    <div>
                                        <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider mb-2 block">
                                            Mood
                                        </label>
                                        <div className="flex items-center gap-2">
                                            {MOODS.map((m) => {
                                                const Icon = m.icon;
                                                return (
                                                    <button
                                                        key={m.value}
                                                        onClick={() => setMood(m.value)}
                                                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border transition-colors ${mood === m.value
                                                                ? 'border-[var(--accent)] bg-[var(--accent-muted)]'
                                                                : 'border-[var(--border)] hover:border-[var(--accent)]'
                                                            }`}
                                                        title={m.label}
                                                    >
                                                        <Icon size={14} style={{ color: m.color }} />
                                                        <span className="text-[var(--text-secondary)]">{m.label}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Rating */}
                                    <div>
                                        <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider mb-2 block">
                                            Trade Quality
                                        </label>
                                        <div className="flex items-center gap-1">
                                            {[1, 2, 3, 4, 5].map((val) => (
                                                <button
                                                    key={val}
                                                    onClick={() => setRating(rating === val ? null : val)}
                                                    className="p-1 transition-colors"
                                                >
                                                    <Star
                                                        size={20}
                                                        className={
                                                            rating && val <= rating
                                                                ? 'text-[#f59e0b] fill-[#f59e0b]'
                                                                : 'text-[var(--border)]'
                                                        }
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    <div>
                                        <label className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider mb-2 block">
                                            Tags
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {DEFAULT_TAGS.map((tag) => (
                                                <button
                                                    key={tag.id}
                                                    onClick={() => {
                                                        if (selectedTags.includes(tag.id)) {
                                                            setSelectedTags(selectedTags.filter((t) => t !== tag.id));
                                                        } else {
                                                            setSelectedTags([...selectedTags, tag.id]);
                                                        }
                                                    }}
                                                    className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${selectedTags.includes(tag.id)
                                                            ? 'border-transparent text-white'
                                                            : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                                                        }`}
                                                    style={
                                                        selectedTags.includes(tag.id)
                                                            ? { backgroundColor: tag.color }
                                                            : undefined
                                                    }
                                                >
                                                    {tag.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12 text-[var(--text-muted)]">
                                    <BookOpen size={32} className="mb-3 opacity-50" />
                                    <p className="text-sm">Select a trade to add or edit a journal entry</p>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Tag stats sidebar */}
                <div className="lg:col-span-3">
                    <Card hover={false}>
                        <CardHeader title="Tag Stats" subtitle={`${entries.length} journal entries`} />
                        <div className="px-5 pb-5 space-y-2">
                            {DEFAULT_TAGS.map((tag) => {
                                const count = tagCounts[tag.id] ?? 0;
                                return (
                                    <div key={tag.id} className="flex items-center justify-between py-1.5">
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="w-2.5 h-2.5 rounded-full"
                                                style={{ backgroundColor: tag.color }}
                                            />
                                            <span className="text-xs text-[var(--text-secondary)]">{tag.label}</span>
                                        </div>
                                        <span className="text-xs font-mono-nums text-[var(--text-muted)]">
                                            {count}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
