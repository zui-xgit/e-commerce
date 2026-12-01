import { Head, router } from "@inertiajs/react";
import { Eye, MoreHorizontal, Trash2, Users } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { CustomerDeleteDialog } from "@/components/admin/customers/customer-delete-dialog";
import { CustomerFiltersBar } from "@/components/admin/customers/customer-filters";
import Heading from "@/components/heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format-date";
import operator from "@/routes/operator";
import type {
    AdminCustomer,
    CustomerFilters,
    CustomersIndexProps,
} from "@/types/admin-customers";

const EMPTY_FILTERS: CustomerFilters = {
    search: "",
    sort: "newest",
};

function CustomerActions({
    customer,
    onView,
    onDelete,
}: {
    customer: AdminCustomer;
    onView: () => void;
    onDelete: () => void;
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0"
                    aria-label={`Actions for ${customer.name}`}
                >
                    <MoreHorizontal />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onView}>
                    <Eye />
                    View profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="text-red-600 dark:text-red-400 focus:text-destructive"
                    onClick={onDelete}
                >
                    <Trash2 />
                    Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export default function CustomersIndex({
    customers,
    filters,
    counts,
}: CustomersIndexProps) {
    const [filtering, setFiltering] = useState(false);
    const [deleting, setDeleting] = useState<AdminCustomer | null>(null);
    const filtersRef = useRef(filters);
    filtersRef.current = filters;

    const visitFilters = useCallback((next: CustomerFilters) => {
        setFiltering(true);
        router.get(operator.customers.index().url, next, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onFinish: () => setFiltering(false),
        });
    }, []);

    const applyFilters = useCallback(
        (next: Partial<CustomerFilters>) =>
            visitFilters({ ...filtersRef.current, ...next }),
        [visitFilters],
    );

    const resetFilters = useCallback(
        () => visitFilters(EMPTY_FILTERS),
        [visitFilters],
    );

    const goToPage = (url: string | null) => {
        if (!url) {
            return;
        }

        setFiltering(true);
        router.visit(url, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setFiltering(false),
        });
    };

    const openCustomer = (uuid: string) =>
        router.visit(operator.customers.show(uuid).url);

    const hasFilters = Boolean(filters.search || filters.sort !== "newest");
    const from =
        customers.total === 0
            ? 0
            : (customers.current_page - 1) * customers.per_page + 1;
    const to = Math.min(
        customers.current_page * customers.per_page,
        customers.total,
    );

    return (
        <>
            <Head title="Customers" />

            <div className="w-full space-y-4">
                <div className="flex flex-col gap-2 border-b pb-4">
                    <Heading
                        title="Customers"
                        description="Find account holders and review their order history."
                    />
                </div>

                <CustomerFiltersBar
                    filters={filters}
                    counts={counts}
                    total={customers.total}
                    filtering={filtering}
                    onChange={applyFilters}
                    onReset={resetFilters}
                />

                {customers.total === 0 && (
                    <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
                        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                            <Users className="size-6 text-muted-foreground" />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-base font-semibold">
                                {hasFilters
                                    ? "No customers match those filters"
                                    : "No customers yet"}
                            </h2>
                            <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                                {hasFilters
                                    ? "Try another name, email or phone number."
                                    : "Customers who create an account will appear here."}
                            </p>
                        </div>
                        {hasFilters && (
                            <Button variant="outline" onClick={resetFilters}>
                                Clear filters
                            </Button>
                        )}
                    </Card>
                )}

                {customers.total > 0 && (
                    <Card className="gap-0 overflow-hidden py-0">
                        <Table className="min-w-[880px] [&_td]:py-3 [&_th]:h-12">
                            <TableHeader>
                                <TableRow className="bg-muted/40 hover:bg-muted/40">
                                    <TableHead className="min-w-48 pl-4">
                                        Customer
                                    </TableHead>
                                    <TableHead className="min-w-48">
                                        Contact
                                    </TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">
                                        Orders
                                    </TableHead>
                                    <TableHead>Joined</TableHead>
                                    <TableHead className="w-12 pr-4">
                                        <span>Actions</span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {customers.data.map((customer) => (
                                    <TableRow
                                        key={customer.uuid}
                                        className="cursor-pointer"
                                        onClick={() =>
                                            openCustomer(customer.uuid)
                                        }
                                    >
                                        <TableCell className="pl-4 font-medium">
                                            {customer.name}
                                        </TableCell>
                                        <TableCell>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {customer.email}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {customer.phone || "No phone"}
                                            </p>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    customer.isVerified
                                                        ? "default"
                                                        : "outline"
                                                }
                                            >
                                                {customer.isVerified
                                                    ? "Verified"
                                                    : "Unverified"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right font-medium tabular-nums">
                                            {customer.orderCount}
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {formatDate(customer.joinedAt)}
                                        </TableCell>
                                        <TableCell
                                            className="pr-4 text-right"
                                            onClick={(event) =>
                                                event.stopPropagation()
                                            }
                                        >
                                            <CustomerActions
                                                customer={customer}
                                                onView={() =>
                                                    openCustomer(customer.uuid)
                                                }
                                                onDelete={() =>
                                                    setDeleting(customer)
                                                }
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-muted-foreground tabular-nums">
                                Showing {from}–{to} of {customers.total}
                            </p>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        customers.current_page <= 1 || filtering
                                    }
                                    onClick={() =>
                                        goToPage(
                                            customers.links[0]?.url ?? null,
                                        )
                                    }
                                >
                                    Previous
                                </Button>
                                <span className="px-1 text-xs text-muted-foreground tabular-nums">
                                    {customers.current_page} /{" "}
                                    {customers.last_page}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        customers.current_page >=
                                            customers.last_page || filtering
                                    }
                                    onClick={() =>
                                        goToPage(
                                            customers.links[
                                                customers.links.length - 1
                                            ]?.url ?? null,
                                        )
                                    }
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    </Card>
                )}
            </div>

            <CustomerDeleteDialog
                open={deleting !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleting(null);
                    }
                }}
                customer={deleting}
            />
        </>
    );
}

CustomersIndex.layout = {
    breadcrumbs: [{ title: "Customers", href: operator.customers.index().url }],
};
