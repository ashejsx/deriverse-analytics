'use client';

import { useState, useMemo } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getPaginationRowModel,
    getFilteredRowModel,
    flexRender,
    createColumnHelper,
    type SortingState,
} from '@tanstack/react-table';
import type { Trade } from '@/types/trade';
import { formatCurrency, formatPrice, formatDateTime, formatDuration } from '@/lib/utils/format';
import { getSolanaExplorerUrl } from '@/lib/utils/constants';
import { ArrowUpDown, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react';

const columnHelper = createColumnHelper<Trade>();

const columns = [
    columnHelper.accessor('symbol', {
        header: 'Symbol',
        cell: (info) => (
            <span className="font-medium text-[var(--text-primary)]">{info.getValue()}</span>
        ),
    }),
    columnHelper.accessor('direction', {
        header: 'Side',
        cell: (info) => {
            const dir = info.getValue();
            return (
                <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${dir === 'long'
                            ? 'bg-[var(--profit)]/10 text-[var(--profit)]'
                            : 'bg-[var(--loss)]/10 text-[var(--loss)]'
                        }`}
                >
                    {dir.toUpperCase()}
                </span>
            );
        },
    }),
    columnHelper.accessor('entryPrice', {
        header: 'Entry',
        cell: (info) => (
            <span className="font-mono-nums text-[var(--text-secondary)]">
                {formatPrice(info.getValue())}
            </span>
        ),
    }),
    columnHelper.accessor('exitPrice', {
        header: 'Exit',
        cell: (info) => {
            const val = info.getValue();
            return (
                <span className="font-mono-nums text-[var(--text-secondary)]">
                    {val !== null ? formatPrice(val) : '—'}
                </span>
            );
        },
    }),
    columnHelper.accessor('size', {
        header: 'Size',
        cell: (info) => (
            <span className="font-mono-nums text-[var(--text-secondary)]">
                {info.getValue().toFixed(4)}
            </span>
        ),
    }),
    columnHelper.accessor('leverage', {
        header: 'Leverage',
        cell: (info) => (
            <span className="font-mono-nums text-[var(--text-muted)]">{info.getValue()}×</span>
        ),
    }),
    columnHelper.accessor('realizedPnl', {
        header: 'P&L',
        cell: (info) => {
            const pnl = info.getValue();
            return (
                <span
                    className={`font-mono-nums font-medium ${pnl >= 0 ? 'text-[var(--profit)]' : 'text-[var(--loss)]'
                        }`}
                >
                    {pnl >= 0 ? '+' : ''}{formatCurrency(pnl)}
                </span>
            );
        },
    }),
    columnHelper.accessor('fees.total', {
        header: 'Fees',
        cell: (info) => (
            <span className="font-mono-nums text-[var(--warning)]">
                {formatCurrency(info.getValue())}
            </span>
        ),
    }),
    columnHelper.accessor('entryTimestamp', {
        header: 'Date',
        cell: (info) => (
            <span className="text-xs text-[var(--text-muted)]">
                {formatDateTime(info.getValue())}
            </span>
        ),
    }),
    columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => {
            const status = info.getValue();
            const colors: Record<string, string> = {
                closed: 'text-[var(--text-secondary)]',
                liquidated: 'text-[var(--loss)]',
                open: 'text-[var(--accent)]',
            };
            return (
                <span className={`text-xs capitalize ${colors[status] ?? ''}`}>
                    {status}
                </span>
            );
        },
    }),
    columnHelper.accessor('txSignature', {
        header: '',
        cell: (info) => (
            <a
                href={getSolanaExplorerUrl(info.getValue())}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
            >
                <ExternalLink size={14} />
            </a>
        ),
        enableSorting: false,
    }),
];

interface TradeTableProps {
    trades: Trade[];
}

export function TradeTable({ trades }: TradeTableProps) {
    const [sorting, setSorting] = useState<SortingState>([
        { id: 'entryTimestamp', desc: true },
    ]);

    const table = useReactTable({
        data: trades,
        columns,
        state: { sorting },
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        initialState: {
            pagination: { pageSize: 25 },
        },
    });

    return (
        <div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id} className="border-b border-[var(--border)]">
                                {headerGroup.headers.map((header) => (
                                    <th
                                        key={header.id}
                                        className="text-left px-3 py-3 text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider cursor-pointer select-none"
                                        onClick={header.column.getToggleSortingHandler()}
                                    >
                                        <div className="flex items-center gap-1">
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                            {header.column.getCanSort() && (
                                                <ArrowUpDown size={12} className="text-[var(--text-muted)]" />
                                            )}
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody>
                        {table.getRowModel().rows.map((row) => (
                            <tr
                                key={row.id}
                                className="border-b border-[var(--border)]/50 hover:bg-[var(--bg-tertiary)] transition-colors"
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <td key={cell.id} className="px-3 py-3 text-sm">
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-3 py-3 border-t border-[var(--border)]">
                <span className="text-xs text-[var(--text-muted)]">
                    Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()} ·{' '}
                    {trades.length} trades
                </span>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] disabled:opacity-30 hover:bg-[var(--bg-tertiary)] transition-colors"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <button
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                        className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] disabled:opacity-30 hover:bg-[var(--bg-tertiary)] transition-colors"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}
