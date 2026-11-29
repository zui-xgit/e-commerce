import { Head, Link, router } from "@inertiajs/react";
import {
    Bell,
    BellOff,
    Check,
    CheckCheck,
    PackageX,
    Trash2,
    TriangleAlert,
    type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import Heading from "@/components/heading";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/lib/format-date";
import { cn } from "@/lib/utils";
import admin from "@/routes/admin";
import {
    AdminNotification,
    NotificationsPageProps,
} from "@/types/admin-notifications";

type Tab = "all" | "unread";

const alertStyles: Record<string, { icon: LucideIcon; className: string }> = {
    out_of_stock: {
        icon: PackageX,
        className: "bg-destructive/10 text-destructive",
    },
    low_stock: {
        icon: TriangleAlert,
        className: "bg-amber-500/10 text-amber-600",
    },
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
    const { icon: Icon, className } =
        alertStyles[notification.stockStatus ?? ""] ?? defaultStyle;

    return (
        <li
            className={cn(
                "flex items-start gap-4 border-l-2 p-4 transition-colors hover:bg-muted/60 sm:px-5",
                notification.isRead
                    ? "border-l-transparent"
                    : "border-l-destructive bg-muted/40",
            )}
        >
            <div
                className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg",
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
                        {notification.type}
                    </Badge>
                    {!notification.isRead && (
                        <span className="sr-only">Unread</span>
                    )}
                </div>

                <p className="text-sm text-muted-foreground">
                    {notification.message}
                </p>
                <p className="text-xs text-muted-foreground">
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
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    title="Delete"
                    aria-label="Delete notification"
                    disabled={busy}
                    onClick={onDelete}
                >
                    <Trash2 />
                </Button>
            </div>
        </li>
    );
}

export default function Notifications({
    notifications,
    counts,
}: NotificationsPageProps) {
    const [tab, setTab] = useState<Tab>("all");
    const [busy, setBusy] = useState(false);

    const visible =
        tab === "unread"
            ? notifications.filter((notification) => !notification.isRead)
            : notifications;

    const send = (method: "post" | "delete", url: string) =>
        router.visit(url, {
            method,
            preserveScroll: true,
            onStart: () => setBusy(true),
            onFinish: () => setBusy(false),
        });

    return (
        <>
            <Head title="Notifications" />

            <div className="w-full min-w-0 space-y-4 sm:space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 [&>header]:mb-0">
                        <Heading
                            title="Notifications"
                            description="Stock alerts and store activity. Unread alerts appear first."
                        />
                    </div>

                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={counts.unread === 0 || busy}
                            onClick={() =>
                                send("post", admin.notifications.readAll().url)
                            }
                        >
                            <CheckCheck />
                            Mark all read
                        </Button>

                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={counts.total === 0 || busy}
                                >
                                    <Trash2 />
                                    Delete all
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Delete all notifications?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This permanently removes all{" "}
                                        {counts.total} notifications from your
                                        list. Other admins keep theirs.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>
                                        Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction onClick={() => {}}>
                                        Delete all
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>

                <Tabs
                    value={tab}
                    onValueChange={(value) => setTab(value as Tab)}
                >
                    <TabsList>
                        <TabsTrigger value="all">
                            All
                            <span className="ml-1.5 text-xs tabular-nums text-muted-foreground">
                                {counts.total}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="unread">
                            Unread
                            {counts.unread > 0 && (
                                <Badge className="ml-1.5 h-5 min-w-5 rounded-full bg-destructive px-1.5 text-[11px] text-white">
                                    {counts.unread}
                                </Badge>
                            )}
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <Card className="gap-0 overflow-hidden py-0">
                    {visible.length === 0 ? (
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
                                        : "No notifications yet"}
                                </h2>
                                <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                                    {tab === "unread"
                                        ? "There are no unread notifications."
                                        : "Low-stock alerts will appear here when products run low."}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <ul className="divide-y">
                            {visible.map((notification) => (
                                <NotificationRow
                                    key={notification.id}
                                    notification={notification}
                                    busy={busy}
                                    onRead={() =>
                                        send(
                                            "post",
                                            admin.notifications.read(
                                                notification.id,
                                            ).url,
                                        )
                                    }
                                    onDelete={() => {}}
                                />
                            ))}
                        </ul>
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
            href: admin.notifications().url,
        },
    ],
};
