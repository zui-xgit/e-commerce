export type NotificationType = "order" | "stock" | "system";

export type NotificationTone = "info" | "success" | "warning" | "danger";

export type AdminNotification = {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    href: string | null;
    tone: NotificationTone;
    createdAt: string;
    isRead: boolean;
};
export type NotificationCounts = {
    unread: number;
    read: number;
    total: number;
};

export type PaginatedNotifications = {
    data: AdminNotification[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export type NotificationsPageProps = {
    notifications: PaginatedNotifications;
    counts: NotificationCounts;
    tab: "all" | "unread" | "read";
};
