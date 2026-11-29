import type { AdminOrderStatus } from "@/types/admin-orders";

export function orderStatusLabel(status: AdminOrderStatus): string {
    return status.charAt(0).toUpperCase() + status.slice(1);
}

export function unitsLabel(count: number): string {
    return `${count} ${count === 1 ? "unit" : "units"}`;
}
