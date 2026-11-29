export type NotificationStockStatus = "low_stock" | "out_of_stock";

export type AdminNotification = {
    id: string;
    type: string;
    title: string;
    message: string;
    href: string | null;
    stockStatus: NotificationStockStatus | null;
    createdAt: string;
    isRead: boolean;
};

export type NotificationCounts = {
    unread: number;
    total: number;
};

export type NotificationsPageProps = {
    notifications: AdminNotification[];
    counts: NotificationCounts;
};
