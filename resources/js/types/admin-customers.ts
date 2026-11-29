import type { AdminOrderStatus } from "@/types/admin-orders";

export type CustomerSort = "newest" | "oldest" | "name" | "orders";

export type CustomerFilters = {
    search: string;
    sort: CustomerSort;
};

export type AdminCustomer = {
    uuid: string;
    name: string;
    email: string;
    phone: string;
    orderCount: number;
    joinedAt: string;
    isVerified: boolean;
};

export type AdminCustomerDelivery = {
    name: string;
    company: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
    phone: string;
    email: string;
};

export type AdminCustomerDetail = AdminCustomer & {
    fulfilledTotal: number;
    delivery: AdminCustomerDelivery | null;
};

export type AdminCustomerOrder = {
    uuid: string;
    orderNumber: string;
    status: AdminOrderStatus;
    total: number;
    placedAt: string;
};

type Pagination<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
};

export type CustomersIndexProps = {
    customers: Pagination<AdminCustomer>;
    filters: CustomerFilters;
    counts: {
        all: number;
        withOrders: number;
    };
};

export type CustomerShowProps = {
    customer: AdminCustomerDetail;
    orders: Pagination<AdminCustomerOrder>;
};
