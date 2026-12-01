export type Role = "admin" | "customer";

export type Permission =
    | "delete-customer"
    | "manage-content"
    | "manage-site-settings"
    | "view-logs";

export type User = {
    uuid: string;
    name: string;
    email: string;
    avatar?: string;
    roles: Role[];
    permissions: Permission[];
    [key: string]: unknown;
};

export type Auth = {
    user: User | null;
    unreadNotificationsCount: number;
};
