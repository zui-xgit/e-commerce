export type LogRange = "today" | "7d" | "30d" | "all";

export type ActivityChangeValues = Record<string, unknown>;

export type ActivityLog = {
    id: number;
    description: string;
    model: string;
    event: string | null;
    causer: { name: string; role: string | null } | null;
    subject: {
        type: string | null;
        id: number | string | null;
        label: string | null;
    };
    createdAt: string;
    changes: {
        old: ActivityChangeValues;
        new: ActivityChangeValues;
    };
    properties: Record<string, unknown>;
};

export type LogFilters = {
    event: string | null;
    q: string | null;
    range: LogRange;
};

export type LogFacets = {
    events: { key: string; total: number }[];
};

export type LogsPageProps = {
    logs: {
        data: ActivityLog[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: { url: string | null; label: string; active: boolean }[];
    };
    filters: LogFilters;
    facets: LogFacets;
    totals: {
        window: number;
        filtered: number;
    };
};
