import { Head, router } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Clock,
    Globe,
    RotateCcw,
    ScrollText,
    Search,
    UserRound,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { formatDate } from '@/lib/format-date';
import { cn } from '@/lib/utils';
import operator from '@/routes/operator';
import type {
    ActivityLog,
    LogFilters,
    LogsPageProps,
} from '@/types/admin-logs';

const rangeOptions = [
    { value: 'all', label: 'All time' },
    { value: 'today', label: 'Today' },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
] as const;

const eventTone: Record<string, string> = {
    created:
        'border-emerald-600/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    updated: 'border-primary/20 bg-primary/10 text-primary',
    deleted: 'border-destructive/25 bg-destructive/10 text-destructive',
    restored:
        'border-amber-600/25 bg-amber-500/10 text-amber-700 dark:text-amber-300',
};

function EventBadge({ event }: { event: string | null }) {
    if (!event) {
        return null;
    }

    return (
        <Badge
            variant="outline"
            className={cn(
                'font-mono text-[11px] tracking-wide uppercase',
                eventTone[event] ?? 'text-muted-foreground',
            )}
        >
            {event}
        </Badge>
    );
}

function formatValue(value: unknown): string {
    if (value === null || value === undefined) {
        return '—';
    }
    if (typeof value === 'string') {
        return value === '' ? '""' : value;
    }
    if (
        typeof value === 'number' ||
        typeof value === 'boolean' ||
        typeof value === 'bigint'
    ) {
        return String(value);
    }
    return JSON.stringify(value) ?? '—';
}

function SegmentedPass({
    log,
    sequence,
}: {
    log: ActivityLog;
    sequence: number;
}) {
    // Before/after attribute snapshots only exist on updated events.
    const showChanges = log.event === 'updated';
    const keys = showChanges
        ? Array.from(
              new Set([
                  ...Object.keys(log.changes.old ?? {}),
                  ...Object.keys(log.changes.new ?? {}),
              ]),
          )
        : [];
    const properties = log.properties ?? {};
    const contextKeys = ['method', 'route', 'ip', 'url', 'user_agent'].filter(
        (key) => properties[key] !== undefined && properties[key] !== null,
    );

    return (
        <Card
            className="gap-0 overflow-hidden py-0"
            aria-label="Activity detail"
        >
            <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                        Pass
                    </span>
                    <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                        #{String(sequence).padStart(3, '0')}
                    </span>
                </div>
                <EventBadge event={log.event} />
            </div>

            <div className="border-t px-4 py-3">
                <p className="text-sm font-medium text-foreground">
                    {log.description}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5 shrink-0" />
                    <span className="tabular-nums">
                        {formatDate(log.createdAt)}
                    </span>
                </p>
            </div>

            <div className="grid grid-cols-1 divide-y border-t sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                <div className="px-4 py-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        <UserRound className="size-3.5" />
                        Causer
                    </p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                        <span>{log.causer?.name ?? 'System'}</span>
                        {log.causer?.role && (
                            <Badge
                                variant="secondary"
                                className="font-mono text-[10px] tracking-wide uppercase"
                            >
                                {log.causer.role}
                            </Badge>
                        )}
                    </p>
                </div>
                <div className="px-4 py-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        <ScrollText className="size-3.5" />
                        Subject
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-foreground">
                        {log.subject.label ?? log.model}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {log.subject.type ?? log.model}
                        {log.subject.id !== null ? ` · #${log.subject.id}` : ''}
                    </p>
                </div>
            </div>

            {showChanges && (
                <div className="border-t px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                            Attribute changes
                        </p>
                        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                            {keys.length}{' '}
                            {keys.length === 1 ? 'field' : 'fields'}
                        </span>
                    </div>

                    {keys.length === 0 ? (
                        <p className="mt-2 text-xs text-muted-foreground">
                            No attribute changes were captured for this event.
                        </p>
                    ) : (
                        <ul className="mt-2 divide-y rounded-md border">
                            {keys.map((key) => {
                                const oldValue = log.changes.old?.[key];
                                const newValue = log.changes.new?.[key];
                                const changed =
                                    formatValue(oldValue) !==
                                    formatValue(newValue);

                                return (
                                    <li
                                        key={key}
                                        className="px-2.5 py-2 text-xs"
                                    >
                                        <p className="font-mono font-medium text-foreground">
                                            {key}
                                        </p>
                                        <div className="mt-1 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-0.5">
                                            <span className="text-muted-foreground">
                                                From
                                            </span>
                                            <span className="break-all text-muted-foreground">
                                                {formatValue(oldValue)}
                                            </span>
                                            <span className="text-muted-foreground">
                                                To
                                            </span>
                                            <span
                                                className={cn(
                                                    'break-all',
                                                    changed
                                                        ? 'font-medium text-foreground'
                                                        : 'text-muted-foreground',
                                                )}
                                            >
                                                {formatValue(newValue)}
                                            </span>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            )}

            <div className="border-t px-4 py-3">
                <p className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    <Globe className="size-3.5" />
                    Request context
                </p>
                {contextKeys.length === 0 ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                        No request context recorded.
                    </p>
                ) : (
                    <dl className="mt-2 space-y-1 text-xs">
                        {contextKeys.map((key) => (
                            <div
                                key={key}
                                className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2"
                            >
                                <dt className="text-muted-foreground">
                                    {key.replace('_', ' ')}
                                </dt>
                                <dd className="break-all text-foreground">
                                    {formatValue(properties[key])}
                                </dd>
                            </div>
                        ))}
                    </dl>
                )}
            </div>
        </Card>
    );
}

function LogRow({
    log,
    sequence,
    selected,
    onSelect,
}: {
    log: ActivityLog;
    sequence: number;
    selected: boolean;
    onSelect: () => void;
}) {
    return (
        <li className="border-b last:border-b-0">
            <button
                type="button"
                onClick={onSelect}
                aria-pressed={selected}
                aria-expanded={selected}
                className={cn(
                    'flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset sm:gap-4 sm:px-5',
                    selected && 'bg-muted/60',
                )}
            >
                <span
                    className={cn(
                        'hidden w-10 shrink-0 font-mono text-xs tabular-nums sm:block',
                        selected
                            ? 'font-semibold text-foreground'
                            : 'text-muted-foreground',
                    )}
                >
                    {String(sequence).padStart(3, '0')}
                </span>

                <span
                    className={cn(
                        'mt-0.5 size-2 shrink-0 rounded-full border',
                        selected
                            ? 'border-primary bg-primary'
                            : 'border-border bg-transparent',
                    )}
                    aria-hidden="true"
                />

                <span className="min-w-0 flex-1 space-y-1">
                    <span className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-medium text-foreground">
                            {log.description}
                        </span>
                        <EventBadge event={log.event} />
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                        {log.model}
                        {log.subject.label ? ` · ${log.subject.label}` : ''}
                        {log.causer
                            ? ` · ${log.causer.name}${log.causer.role ? ` (${log.causer.role})` : ''}`
                            : ''}
                    </span>
                </span>

                <span className="shrink-0 text-right text-xs text-muted-foreground tabular-nums">
                    <span className="hidden sm:inline">
                        {formatDate(log.createdAt)}
                    </span>
                    <span className="sm:hidden">
                        {formatDate(log.createdAt).split(',')[0]}
                    </span>
                </span>
            </button>

            {selected && (
                <div className="border-t bg-muted/20 px-4 py-4 lg:hidden">
                    <SegmentedPass log={log} sequence={sequence} />
                </div>
            )}
        </li>
    );
}

const selectClassName =
    'h-9 cursor-pointer rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export default function Logs({ logs, filters, facets, totals }: LogsPageProps) {
    const [search, setSearch] = useState(filters.q ?? '');
    const [selectedId, setSelectedId] = useState<number | null>(
        logs.data[0]?.id ?? null,
    );
    const [loading, setLoading] = useState(false);
    const filtersRef = useRef(filters);
    filtersRef.current = filters;

    useEffect(() => {
        setSearch(filters.q ?? '');
    }, [filters.q]);

    useEffect(() => {
        setSelectedId((current) =>
            logs.data.some((log) => log.id === current)
                ? current
                : (logs.data[0]?.id ?? null),
        );
    }, [logs.data]);

    const visit = (next: LogFilters) => {
        const query: Record<string, string> = { range: next.range };
        if (next.event) query.event = next.event;
        if (next.q) query.q = next.q;

        setLoading(true);
        router.get(operator.logs().url, query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onFinish: () => setLoading(false),
        });
    };

    const debouncedSearch = useDebouncedCallback((value: string) => {
        visit({ ...filtersRef.current, q: value.trim() || null });
    }, 350);

    const goToPage = (url: string | null) => {
        if (!url || loading) {
            return;
        }

        setLoading(true);
        router.visit(url, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setLoading(false),
        });
    };

    const hasFilters =
        filters.event !== null || filters.q !== null || filters.range !== 'all';

    const reset = () => {
        debouncedSearch.cancel();
        setSearch('');
        visit({ event: null, q: null, range: 'all' });
    };

    const from =
        logs.total === 0 ? 0 : (logs.current_page - 1) * logs.per_page + 1;
    const to = Math.min(logs.current_page * logs.per_page, logs.total);
    const selected = logs.data.find((log) => log.id === selectedId) ?? null;
    const selectedSequence =
        selected !== null
            ? (logs.current_page - 1) * logs.per_page +
              logs.data.findIndex((log) => log.id === selected.id) +
              1
            : 0;

    return (
        <>
            <Head title="Activity logs" />

            <div className="w-full min-w-0 space-y-4">
                <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0 [&>header]:mb-0">
                        <Heading
                            title="Activity logs"
                            description="Who changed what, and when. Every tracked model event is recorded here."
                        />
                    </div>
                    <p
                        className="text-xs text-muted-foreground tabular-nums"
                        aria-live="polite"
                    >
                        {totals.filtered} of {totals.window}{' '}
                        {totals.window === 1 ? 'entry' : 'entries'}
                    </p>
                </div>

                <Card className="gap-0 py-0">
                    <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
                        <div className="relative flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    debouncedSearch(event.target.value);
                                }}
                                placeholder="Search descriptions"
                                aria-label="Search activity descriptions"
                                className="h-9 pl-8"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={filters.event ?? ''}
                                onChange={(event) =>
                                    visit({
                                        ...filters,
                                        event: event.target.value || null,
                                    })
                                }
                                aria-label="Filter by event"
                                className={selectClassName}
                            >
                                <option value="">All events</option>
                                {facets.events.map((facet) => (
                                    <option key={facet.key} value={facet.key}>
                                        {facet.key} ({facet.total})
                                    </option>
                                ))}
                            </select>

                            <select
                                value={filters.range}
                                onChange={(event) =>
                                    visit({
                                        ...filters,
                                        range: event.target
                                            .value as LogFilters['range'],
                                    })
                                }
                                aria-label="Filter by date range"
                                className={selectClassName}
                            >
                                {rangeOptions.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            {hasFilters && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="cursor-pointer text-muted-foreground"
                                    onClick={reset}
                                >
                                    <RotateCcw />
                                    Reset
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>

                <div
                    className={cn(
                        'grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_24rem] xl:grid-cols-[minmax(0,1fr)_27rem]',
                        loading && 'opacity-60 transition-opacity',
                    )}
                >
                    <Card className="gap-0 overflow-hidden py-0">
                        {logs.data.length === 0 ? (
                            <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
                                <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                                    <ScrollText className="size-6 text-muted-foreground" />
                                </div>
                                <div className="space-y-1">
                                    <h2 className="text-base font-semibold">
                                        {hasFilters
                                            ? 'No entries match these filters'
                                            : 'No activity recorded yet'}
                                    </h2>
                                    <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                                        {hasFilters
                                            ? 'Try a different model, event, search term or date range.'
                                            : 'Changes to products, orders, categories, banners, users and site settings will appear here.'}
                                    </p>
                                </div>
                                {hasFilters && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="cursor-pointer"
                                        onClick={reset}
                                    >
                                        <RotateCcw />
                                        Clear filters
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <ul className="divide-y">
                                {logs.data.map((log, index) => (
                                    <LogRow
                                        key={log.id}
                                        log={log}
                                        sequence={
                                            (logs.current_page - 1) *
                                                logs.per_page +
                                            index +
                                            1
                                        }
                                        selected={log.id === selectedId}
                                        onSelect={() => setSelectedId(log.id)}
                                    />
                                ))}
                            </ul>
                        )}

                        {logs.total > 0 && (
                            <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-xs text-muted-foreground tabular-nums">
                                    Showing {from}–{to} of {logs.total}
                                </p>
                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="cursor-pointer"
                                        disabled={
                                            logs.current_page <= 1 || loading
                                        }
                                        onClick={() =>
                                            goToPage(logs.links[0]?.url ?? null)
                                        }
                                    >
                                        <ChevronLeft />
                                        Previous
                                    </Button>
                                    <span className="px-1 text-xs text-muted-foreground tabular-nums">
                                        {logs.current_page} / {logs.last_page}
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="cursor-pointer"
                                        disabled={
                                            logs.current_page >=
                                                logs.last_page || loading
                                        }
                                        onClick={() =>
                                            goToPage(
                                                logs.links[
                                                    logs.links.length - 1
                                                ]?.url ?? null,
                                            )
                                        }
                                    >
                                        Next
                                        <ChevronRight />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </Card>

                    <div className="hidden lg:sticky lg:top-4 lg:block">
                        {selected !== null ? (
                            <SegmentedPass
                                log={selected}
                                sequence={selectedSequence}
                            />
                        ) : (
                            <Card className="flex flex-col items-center gap-2 px-6 py-12 text-center">
                                <ScrollText className="size-6 text-muted-foreground" />
                                <p className="text-sm font-medium">
                                    Select an entry
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Choose a row from the ledger to inspect its
                                    changes and request context.
                                </p>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

Logs.layout = {
    breadcrumbs: [
        {
            title: 'Activity logs',
            href: operator.logs().url,
        },
    ],
};
