export type Role = "admin" | "customer";

export type Permission =
    | "view-orders"
    | "manage-orders"
    | "view-products"
    | "create-products"
    | "edit-products"
    | "delete-products"
    | "manage-categories"
    | "manage-banners"
    | "manage-media"
    | "view-customers"
    | "manage-staff"
    | "manage-settings"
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
