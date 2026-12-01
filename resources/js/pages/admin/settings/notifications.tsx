import { Head, Link, router } from "@inertiajs/react";
import {
    Bell,
    BellOff,
    Check,
    CheckCheck,
    PackageX,
    ShoppingCart,
    Trash2,
    type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import Heading from "@/components/heading";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/lib/format-date";
import { cn } from "@/lib/utils";
import operator from "@/routes/operator";
import {
    AdminNotification,
    NotificationTone,
    NotificationType,
    NotificationsPageProps,
} from "@/types/admin-notifications";

type Tab = "all" | "unread" | "read";

const typeStyles: Record<
    NotificationType,
    { icon: LucideIcon; label: string }
> = {
    order: { icon: ShoppingCart, label: "Order" },
    stock: { icon: PackageX, label: "Stock" },
    system: { icon: Bell, label: "System" },
};

const toneStyles: Record<NotificationTone, string> = {
    info: "bg-muted text-muted-foreground",
    success: "bg-emerald-500/10 text-emerald-600",
    warning: "bg-amber-500/10 text-amber-600",
    danger: "bg-destructive/10 text-destructive",
};

const defaultStyle = {
    icon: Bell,
    className: "bg-muted text-muted-foreground",
};

function NotificationRow({
    notification,
    busy,
    onRead,
    onDelete,
}: {
    notification: AdminNotification;
    busy: boolean;
    onRead: () => void;
    onDelete: () => void;
}) {
    const type = typeStyles[notification.type] ?? {
        icon: Bell,
        label: "System",
    };
    const Icon = type.icon;
    const className = toneStyles[notification.tone] ?? defaultStyle.className;

    return (
        <li
            className={cn(
                "flex items-start gap-3 border-l-2 p-4 transition-colors hover:bg-muted/50 sm:gap-4 sm:px-5",
                notification.isRead
                    ? "border-l-transparent"
                    : "border-l-primary bg-muted/30",
            )}
        >
            <div
                className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg sm:size-10",
                    className,
                )}
            >
                <Icon className="size-5" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                    {notification.href ? (
                        <Link
                            href={notification.href}
                            className="text-sm font-semibold hover:underline"
                        >
                            {notification.title}
                        </Link>
                    ) : (
                        <p className="text-sm font-semibold">
                            {notification.title}
                        </p>
                    )}
                    <Badge variant="secondary" className="text-[11px]">
                        {type.label}
                    </Badge>
                    {!notification.isRead && (
                        <span
                            className="size-1.5 rounded-full bg-primary"
                            aria-label="Unread"
                        />
                    )}
                </div>

                <p className="text-sm text-muted-foreground">
                    {notification.message}
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                    {formatDate(notification.createdAt)}
                </p>
            </div>

            <div className="flex shrink-0 gap-1">
                {!notification.isRead && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        title="Mark as read"
                        aria-label="Mark as read"
                        disabled={busy}
                        onClick={onRead}
                    >
                        <Check />
                    </Button>
                )}

                <ConfirmDialog
                    title="Delete notification ? "
                    description="This notification will be removed from your list."
                    confirmLabel="Delete"
                    destructive
                    onConfirm={onDelete}
                >
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-destructive"
                        title="Delete"
                        aria-label="Delete notification"
                        disabled={busy}
                    >
                        <Trash2 />
                    </Button>
                </ConfirmDialog>
            </div>
        </li>
    );
}

export default function Notifications({
    notifications,
    counts,
    tab,
}: NotificationsPageProps) {
    const [busy, setBusy] = useState(false);
    const [loading, setLoading] = useState(false);
    const disabled = busy || loading;

    const send = (method: "post" | "delete", url: string) =>
        router.visit(url, {
            method,
            preserveScroll: true,
            onStart: () => setBusy(true),
            onFinish: () => setBusy(false),
        });

    const switchTab = (next: Tab) => {
        if (next === tab) {
            return;
        }

        setLoading(true);
        router.get(
            operator.notifications().url,
            { tab: next },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onFinish: () => setLoading(false),
            },
        );
    };

    const goToPage = (url: string | null) => {
        if (!url || disabled) {
            return;
        }

        setLoading(true);
        router.visit(url, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setLoading(false),
        });
    };

    const from =
        notifications.total === 0
            ? 0
            : (notifications.current_page - 1) * notifications.per_page + 1;
    const to = Math.min(
        notifications.current_page * notifications.per_page,
        notifications.total,
    );

    return (
        <>
            <Head title="Notifications" />

            <div className="w-full min-w-0 space-y-4">
                <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0 [&>header]:mb-0">
                        <Heading
                            title="Notifications"
                            description="Stock alerts and store activity. Unread alerts appear first."
                        />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={counts.unread === 0 || disabled}
                            onClick={() =>
                                send(
                                    "post",
                                    operator.notifications.readAll().url,
                                )
                            }
                        >
                            <CheckCheck />
                            Mark all read
                        </Button>

                        <ConfirmDialog
                            trigger={
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={counts.total === 0 || disabled}
                                >
                                    <Trash2 />
                                    Delete all
                                </Button>
                            }
                            title="Delete all notifications?"
                            destructive
                            description={
                                <>
                                    This permanently removes all {counts.total}{" "}
                                    notifications from your list. Other admins
                                    keep theirs.
                                </>
                            }
                            confirmLabel="Delete all"
                            onConfirm={() =>
                                send(
                                    "delete",
                                    operator.notifications.deleteAll().url,
                                )
                            }
                        />
                    </div>
                </div>

                <Tabs
                    value={tab}
                    onValueChange={(value) => switchTab(value as Tab)}
                >
                    <TabsList className="" variant={"line"}>
                        <TabsTrigger
                            className="cursor-pointer"
                            value="all"
                            disabled={loading}
                        >
                            All
                            <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">
                                {counts.total}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger
                            className="cursor-pointer"
                            value="unread"
                            disabled={loading}
                        >
                            Unread
                            {counts.unread > 0 ? (
                                <Badge className="ml-1.5 h-5 min-w-5 rounded-full bg-primary px-1.5 text-[11px]">
                                    {counts.unread}
                                </Badge>
                            ) : (
                                <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">
                                    0
                                </span>
                            )}
                        </TabsTrigger>
                        <TabsTrigger
                            className="cursor-pointer"
                            value="read"
                            disabled={loading}
                        >
                            Read
                            <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">
                                {counts.read}
                            </span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <Card className="gap-0 overflow-hidden py-0">
                    {notifications.data.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
                            <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                                {tab === "unread" ? (
                                    <CheckCheck className="size-6 text-muted-foreground" />
                                ) : (
                                    <BellOff className="size-6 text-muted-foreground" />
                                )}
                            </div>
                            <div className="space-y-1">
                                <h2 className="text-base font-semibold">
                                    {tab === "unread"
                                        ? "You're all caught up"
                                        : tab === "read"
                                          ? "No read notifications"
                                          : "No notifications yet"}
                                </h2>
                                <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                                    {tab === "unread"
                                        ? "There are no unread notifications."
                                        : tab === "read"
                                          ? "Notifications you mark as read will appear here."
                                          : "Low-stock alerts will appear here when products run low."}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <ul className="divide-y">
                            {notifications.data.map((notification) => (
                                <NotificationRow
                                    key={notification.id}
                                    notification={notification}
                                    busy={disabled}
                                    onRead={() =>
                                        send(
                                            "post",
                                            operator.notifications.read(
                                                notification.id,
                                            ).url,
                                        )
                                    }
                                    onDelete={() =>
                                        send(
                                            "delete",
                                            operator.notifications.delete(
                                                notification.id,
                                            ).url,
                                        )
                                    }
                                />
                            ))}
                        </ul>
                    )}

                    {notifications.total > 0 && (
                        <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-muted-foreground tabular-nums">
                                Showing {from}–{to} of {notifications.total}
                            </p>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        notifications.current_page <= 1 ||
                                        disabled
                                    }
                                    onClick={() =>
                                        goToPage(
                                            notifications.links[0]?.url ?? null,
                                        )
                                    }
                                >
                                    Previous
                                </Button>
                                <span className="px-1 text-xs text-muted-foreground tabular-nums">
                                    {notifications.current_page} /{" "}
                                    {notifications.last_page}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        notifications.current_page >=
                                            notifications.last_page || disabled
                                    }
                                    onClick={() =>
                                        goToPage(
                                            notifications.links[
                                                notifications.links.length - 1
                                            ]?.url ?? null,
                                        )
                                    }
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </>
    );
}

Notifications.layout = {
    breadcrumbs: [
        {
            title: "Notifications",
            href: operator.notifications().url,
        },
    ],
};
