'use client';

/**
 * Table Component - D3 Healthcare Design System
 * Responsive table with sorting, hover effects, and mobile optimization
 */

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { EmptyState } from '@/components/notifications/EmptyState';

export interface Column<T> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

export interface TableProps<T> {
  data: T[];
  columns: Column<T>[];
  onRowClick?: (row: T) => void;
  stickyHeader?: boolean;
  hoverable?: boolean;
  striped?: boolean;
  className?: string;
  caption?: string;
  emptyStateTitle?: string;
  emptyStateDescription?: string;
  emptyStateActionLabel?: string;
  onEmptyStateAction?: () => void;
  emptyStateActionHref?: string;
}

export function Table<T extends object>({
  data,
  columns,
  onRowClick,
  stickyHeader = false,
  hoverable = true,
  striped = false,
  className,
  caption,
  emptyStateTitle,
  emptyStateDescription,
  emptyStateActionLabel,
  onEmptyStateAction,
  emptyStateActionHref,
}: TableProps<T>) {
  const [sortBy, setSortBy] = React.useState<string | null>(null);
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc');

  const handleSort = (columnKey: string) => {
    if (sortBy === columnKey) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(columnKey);
      setSortOrder('asc');
    }
  };

  const sortedData = React.useMemo(() => {
    if (!sortBy) return data;

    return [...data].sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[sortBy];
      const bVal = (b as Record<string, unknown>)[sortBy];

      if (aVal === bVal) return 0;

      const normalizeValue = (value: unknown) => {
        if (value instanceof Date) return value.getTime();
        if (typeof value === 'number' || typeof value === 'string') return value;
        return String(value ?? '');
      };

      const normalizedA = normalizeValue(aVal);
      const normalizedB = normalizeValue(bVal);
      const comparison = normalizedA < normalizedB ? -1 : 1;

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [data, sortBy, sortOrder]);

  const handleRowKeyDown = (event: React.KeyboardEvent<HTMLTableRowElement>, row: T) => {
    if (!onRowClick) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onRowClick(row);
    }
  };

  return (
    <div className={cn('ui-table-shell', className)}>
      <table className="w-full border-collapse bg-surface">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className={cn('ui-table-head border-b border-card-border', stickyHeader && 'sticky top-0 z-10')}>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'ui-table-cell text-left text-xs font-semibold text-text-secondary uppercase tracking-[0.12em]',
                  column.className
                )}
              >
                {column.sortable ? (
                  <button
                    type="button"
                    onClick={() => handleSort(column.key)}
                    className="ui-button-ghost ui-focus-ring -mx-2 inline-flex min-h-0 items-center gap-2 rounded-md px-2 py-1 text-left text-inherit"
                    aria-label={`Sort by ${column.header}`}
                    aria-pressed={sortBy === column.key}
                  >
                    <span>{column.header}</span>
                    <span className="flex flex-col" aria-hidden="true">
                      <svg
                        className={cn(
                          'w-3 h-3',
                          sortBy === column.key && sortOrder === 'asc' ? 'text-navy' : 'text-text-muted'
                        )}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L10 6.414l-3.293 3.293a1 1 0 01-1.414 0z" />
                      </svg>
                      <svg
                        className={cn(
                          'w-3 h-3 -mt-1',
                          sortBy === column.key && sortOrder === 'desc' ? 'text-navy' : 'text-text-muted'
                        )}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L10 13.586l3.293-3.293a1 1 0 011.414 0z" />
                      </svg>
                    </span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">{column.header}</div>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-card-border">
          {sortedData.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-12">
                <EmptyState
                  title={emptyStateTitle ?? 'No data available'}
                  description={emptyStateDescription ?? 'Try adjusting your filters or search terms.'}
                  actionLabel={emptyStateActionLabel}
                  onAction={onEmptyStateAction}
                  actionHref={emptyStateActionHref}
                  className="shadow-none"
                />
              </td>
            </tr>
          ) : (
            sortedData.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className={cn(
                  'transition-colors',
                  hoverable && 'hover:bg-surface-alt',
                  striped && rowIndex % 2 === 1 && 'bg-surface-alt dark:bg-sky-pale/30',
                  onRowClick && 'cursor-pointer focus-visible:bg-surface-alt focus-visible:outline-none'
                )}
                onClick={() => onRowClick?.(row)}
                onKeyDown={(event) => handleRowKeyDown(event, row)}
                tabIndex={onRowClick ? 0 : undefined}
                role={onRowClick ? 'button' : undefined}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn('ui-table-cell text-sm text-text-primary whitespace-nowrap', column.className)}
                  >
                    {column.render ? column.render(row) : (row as Record<string, unknown>)[column.key] as React.ReactNode}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

Table.displayName = 'Table';
