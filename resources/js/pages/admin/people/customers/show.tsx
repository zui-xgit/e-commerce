import { Head, router, usePage } from "@inertiajs/react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BackButton } from "@/components/admin/back-button";
import { CustomerDeleteDialog } from "@/components/admin/customers/customer-delete-dialog";
import { OrderStatusBadge } from "@/components/admin/orders/order-status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { formatDate } from "@/lib/format-date";
import { formatProductPrice } from "@/lib/admin-products";
import operator from "@/routes/operator";
import type {
    AdminCustomerDetail,
    CustomerShowProps,
} from "@/types/admin-customers";

function Detail({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div className="grid gap-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="min-w-0 text-sm font-medium break-words">{value}</dd>
        </div>
    );
}

export default function CustomerShow({ customer, orders }: CustomerShowProps) {
    const currency = useSiteSettings().currency;
    const errors =
        usePage<{ errors: Record<string, string> }>().props.errors ?? {};
    const [deleting, setDeleting] = useState(false);

    const goToPage = (url: string | null) => {
        if (url) {
            router.visit(url, { preserveScroll: true });
        }
    };

    const deletable: AdminCustomerDetail = customer;

    return (
        <>
            <Head title={customer.name} />

            <div className="w-full space-y-5">
                <header className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                        <BackButton className="mt-0.5" />
                        <div className="min-w-0 space-y-2">
                            <div className="space-y-1">
                                <h1 className="text-xl font-semibold tracking-tight">
                                    {customer.name}
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    {customer.email}
                                </p>
                            </div>
                            <Badge
                                variant={
                                    customer.isVerified ? "default" : "outline"
                                }
                            >
                                {customer.isVerified
                                    ? "Verified"
                                    : "Unverified"}
                            </Badge>
                        </div>
                    </div>

                    <Button
                        id="delete-customer"
                        variant="outline"
                        className="w-full text-red-600 dark:text-red-400 hover:bg-destructive/10 hover:text-destructive sm:w-auto"
                        onClick={() => setDeleting(true)}
                    >
                        <Trash2 />
                        Delete customer
                    </Button>
                </header>

                {errors.customer && (
                    <Alert variant="destructive">
                        <AlertTriangle />
                        <AlertTitle>Customer not deleted</AlertTitle>
                        <AlertDescription>{errors.customer}</AlertDescription>
                    </Alert>
                )}

                <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
                    <div className="flex min-w-0 flex-col gap-5">
                        <Card className="gap-0 py-0">
                            <CardHeader className="border-b px-5 py-4">
                                <CardTitle className="text-base">
                                    Customer details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-5 p-5 sm:grid-cols-2">
                                <dl className="space-y-3">
                                    <Detail
                                        label="Name"
                                        value={customer.name}
                                    />
                                    <Detail
                                        label="Email"
                                        value={customer.email}
                                    />
                                    <Detail
                                        label="Phone"
                                        value={customer.phone || "Not provided"}
                                    />
                                </dl>
                                <dl className="space-y-3 sm:border-l sm:pl-5">
                                    <Detail
                                        label="Joined"
                                        value={formatDate(customer.joinedAt)}
                                    />
                                    <Detail label="Account" value="Customer" />
                                    <Detail
                                        label="Email verification"
                                        value={
                                            customer.isVerified
                                                ? "Verified"
                                                : "Not verified"
                                        }
                                    />
                                </dl>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 overflow-hidden py-0">
                            <CardHeader className="flex flex-row items-center justify-between gap-4 border-b px-5 py-4">
                                <div className="space-y-1">
                                    <CardTitle className="text-base">
                                        Order history
                                    </CardTitle>
                                    <p className="text-xs text-muted-foreground">
                                        Recent orders placed with this account
                                    </p>
                                </div>
                                <Badge
                                    variant="secondary"
                                    className="tabular-nums"
                                >
                                    {orders.total}
                                </Badge>
                            </CardHeader>
                            <CardContent className="px-5 py-2">
                                {orders.total === 0 ? (
                                    <p className="py-8 text-center text-sm text-muted-foreground">
                                        This customer has not placed an order.
                                    </p>
                                ) : (
                                    <>
                                        <div className="hidden sm:block">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow className="hover:bg-transparent">
                                                        <TableHead className="pl-0">
                                                            Order
                                                        </TableHead>
                                                        <TableHead>
                                                            Status
                                                        </TableHead>
                                                        <TableHead className="text-right">
                                                            Total
                                                        </TableHead>
                                                        <TableHead className="pr-0 text-right">
                                                            Placed
                                                        </TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {orders.data.map(
                                                        (order) => (
                                                            <TableRow
                                                                key={order.uuid}
                                                                className="cursor-pointer "
                                                                onClick={() =>
                                                                    router.visit(
                                                                        operator.orders.show(
                                                                            order.uuid,
                                                                        ).url,
                                                                    )
                                                                }
                                                            >
                                                                <TableCell className="pl-0 font-medium">
                                                                    {
                                                                        order.orderNumber
                                                                    }
                                                                </TableCell>
                                                                <TableCell>
                                                                    <OrderStatusBadge
                                                                        status={
                                                                            order.status
                                                                        }
                                                                    />
                                                                </TableCell>
                                                                <TableCell className="text-right font-medium tabular-nums">
                                                                    {formatProductPrice(
                                                                        order.total,
                                                                        currency,
                                                                    )}
                                                                </TableCell>
                                                                <TableCell className="pr-0 text-right text-xs text-muted-foreground">
                                                                    {formatDate(
                                                                        order.placedAt,
                                                                    )}
                                                                </TableCell>
                                                            </TableRow>
                                                        ),
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </div>

                                        <ul className="sm:hidden">
                                            {orders.data.map((order) => (
                                                <li
                                                    key={order.uuid}
                                                    className="flex items-center justify-between gap-3 border-b py-3 last:border-b-0"
                                                >
                                                    <div className="min-w-0 space-y-1">
                                                        <p className="text-sm font-medium">
                                                            {order.orderNumber}
                                                        </p>
                                                        <OrderStatusBadge
                                                            status={
                                                                order.status
                                                            }
                                                        />
                                                    </div>
                                                    <p className="shrink-0 text-sm font-medium tabular-nums">
                                                        {formatProductPrice(
                                                            order.total,
                                                            currency,
                                                        )}
                                                    </p>
                                                </li>
                                            ))}
                                        </ul>

                                        <div className="flex items-center justify-between border-t pt-3">
                                            <p className="text-xs text-muted-foreground tabular-nums">
                                                {orders.current_page} /{" "}
                                                {orders.last_page}
                                            </p>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={
                                                        orders.current_page <= 1
                                                    }
                                                    onClick={() =>
                                                        goToPage(
                                                            orders.links[0]
                                                                ?.url ?? null,
                                                        )
                                                    }
                                                >
                                                    Previous
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={
                                                        orders.current_page >=
                                                        orders.last_page
                                                    }
                                                    onClick={() =>
                                                        goToPage(
                                                            orders.links[
                                                                orders.links
                                                                    .length - 1
                                                            ]?.url ?? null,
                                                        )
                                                    }
                                                >
                                                    Next
                                                </Button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="flex flex-col gap-5">
                        <Card className="gap-0 py-0">
                            <CardHeader className="border-b px-5 py-4">
                                <CardTitle className="text-base">
                                    Order summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-4 p-5">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">
                                        Orders
                                    </p>
                                    <p className="text-lg font-semibold tabular-nums">
                                        {customer.orderCount}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">
                                        Fulfilled
                                    </p>
                                    <p className="text-lg font-semibold tabular-nums">
                                        {formatProductPrice(
                                            customer.fulfilledTotal,
                                            currency,
                                        )}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="gap-0 py-0">
                            <CardHeader className="border-b px-5 py-4">
                                <CardTitle className="text-base">
                                    Saved delivery address
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-5">
                                {customer.delivery ? (
                                    <dl className="space-y-3">
                                        <Detail
                                            label="Recipient"
                                            value={customer.delivery.name}
                                        />
                                        {customer.delivery.company && (
                                            <Detail
                                                label="Company"
                                                value={
                                                    customer.delivery.company
                                                }
                                            />
                                        )}
                                        <Detail
                                            label="Address"
                                            value={
                                                <span className="whitespace-pre-line">
                                                    {[
                                                        customer.delivery
                                                            .address,
                                                        customer.delivery.city,
                                                        customer.delivery
                                                            .postalCode,
                                                        customer.delivery
                                                            .country,
                                                    ]
                                                        .filter(Boolean)
                                                        .join("\n")}
                                                </span>
                                            }
                                        />
                                        <Detail
                                            label="Phone"
                                            value={customer.delivery.phone}
                                        />
                                    </dl>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No delivery address saved for this
                                        account.
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            <CustomerDeleteDialog
                open={deleting}
                onOpenChange={setDeleting}
                customer={deletable}
            />
        </>
    );
}

CustomerShow.layout = {
    breadcrumbs: [
        { title: "Customers", href: operator.customers.index().url },
        { title: "Profile", href: "#" },
    ],
};
