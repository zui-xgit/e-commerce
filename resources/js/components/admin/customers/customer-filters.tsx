import { LoaderCircle, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type {
    CustomerFilters,
    CustomerSort,
} from "@/types/admin-customers";

const SORT_OPTIONS: { value: CustomerSort; label: string }[] = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
    { value: "name", label: "Name: A–Z" },
    { value: "orders", label: "Most orders" },
];

export function CustomerFiltersBar({
    filters,
    counts,
    total,
    filtering,
    onChange,
    onReset,
}: {
    filters: CustomerFilters;
    counts: { all: number; withOrders: number };
    total: number;
    filtering: boolean;
    onChange: (next: Partial<CustomerFilters>) => void;
    onReset: () => void;
}) {
    const [search, setSearch] = useState(filters.search);

    useEffect(() => {
        setSearch(filters.search);
    }, [filters.search]);

    useEffect(() => {
        if (search === filters.search) {
            return;
        }

        const timer = window.setTimeout(() => onChange({ search }), 300);

        return () => window.clearTimeout(timer);
    }, [search, filters.search, onChange]);

    const hasFilters = Boolean(filters.search || filters.sort !== "newest");

    return (
        <div className="space-y-3 rounded-lg border bg-card p-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative w-full sm:max-w-xs">
                    <Search
                        aria-hidden="true"
                        className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                        id="customer-search"
                        type="search"
                        value={search}
                        placeholder="Name, email or phone"
                        aria-label="Search customers"
                        className="pl-9"
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <Select
                    value={filters.sort}
                    onValueChange={(value) =>
                        onChange({ sort: value as CustomerSort })
                    }
                >
                    <SelectTrigger
                        id="customer-sort"
                        aria-label="Sort customers"
                        className="w-full sm:w-48"
                    >
                        <SelectValue placeholder="Sort" />
                    </SelectTrigger>
                    <SelectContent>
                        {SORT_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {hasFilters && (
                    <Button type="button" variant="ghost" size="sm" onClick={onReset}>
                        <X />
                        Clear filters
                    </Button>
                )}
            </div>

            <div className="flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground tabular-nums">
                    {filtering && (
                        <LoaderCircle className="size-3 animate-spin" />
                    )}
                    {total} {total === 1 ? "customer" : "customers"}
                </span>
                <span className="ml-auto tabular-nums">
                    {counts.withOrders} with orders
                </span>
            </div>
        </div>
    );
}
