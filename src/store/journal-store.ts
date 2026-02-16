import { create } from 'zustand';
import type { JournalEntry, TradeTag } from '@/types/journal';
import { DEFAULT_TAGS } from '@/types/journal';

const STORAGE_PREFIX = 'deriverse-journal';

interface JournalState {
    entries: JournalEntry[];
    tags: TradeTag[];
    addEntry: (entry: JournalEntry) => void;
    updateEntry: (id: string, updates: Partial<JournalEntry>) => void;
    removeEntry: (id: string) => void;
    addTag: (tag: TradeTag) => void;
    removeTag: (id: string) => void;
    loadFromStorage: (walletKey?: string) => void;
    saveToStorage: (walletKey?: string) => void;
}

export const useJournalStore = create<JournalState>((set, get) => ({
    entries: [],
    tags: [...DEFAULT_TAGS],

    addEntry: (entry) => {
        set((state) => ({ entries: [...state.entries, entry] }));
        get().saveToStorage();
    },

    updateEntry: (id, updates) => {
        set((state) => ({
            entries: state.entries.map((e) =>
                e.id === id ? { ...e, ...updates, updatedAt: Date.now() } : e
            ),
        }));
        get().saveToStorage();
    },

    removeEntry: (id) => {
        set((state) => ({
            entries: state.entries.filter((e) => e.id !== id),
        }));
        get().saveToStorage();
    },

    addTag: (tag) => {
        set((state) => ({ tags: [...state.tags, tag] }));
        get().saveToStorage();
    },

    removeTag: (id) => {
        set((state) => ({
            tags: state.tags.filter((t) => t.id !== id),
        }));
        get().saveToStorage();
    },

    loadFromStorage: (walletKey) => {
        if (typeof window === 'undefined') return;
        const key = `${STORAGE_PREFIX}-${walletKey || 'demo'}`;
        try {
            const stored = localStorage.getItem(key);
            if (stored) {
                const data = JSON.parse(stored);

                // Validate shape before trusting localStorage contents
                const entries = Array.isArray(data.entries)
                    ? data.entries.filter(
                        (e: unknown) =>
                            typeof e === 'object' &&
                            e !== null &&
                            'id' in e &&
                            'tradeId' in e &&
                            'notes' in e
                    )
                    : [];
                const tags = Array.isArray(data.tags) ? data.tags : [...DEFAULT_TAGS];

                set({ entries, tags });
            }
        } catch {
            console.warn('Failed to load journal data from localStorage');
        }
    },

    saveToStorage: (walletKey) => {
        if (typeof window === 'undefined') return;
        const key = `${STORAGE_PREFIX}-${walletKey || 'demo'}`;
        const { entries, tags } = get();
        try {
            localStorage.setItem(key, JSON.stringify({ entries, tags }));
        } catch {
            console.warn('Failed to save journal data to localStorage');
        }
    },
}));
