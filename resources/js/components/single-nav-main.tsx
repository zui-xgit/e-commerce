import { Link } from "@inertiajs/react";
import {
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "./ui/sidebar";
import { useCurrentUrl } from "@/hooks/use-current-url";
import { LucideIcon } from "lucide-react";
import type { InertiaLinkProps } from "@inertiajs/react";
import { cn } from "cn";

export type NavItem = {
    title: string;
    href: NonNullable<InertiaLinkProps["href"]>;
    icon: LucideIcon | null;
    badge?: number;
};

const SingleNavMain = ({ title, href, icon: Icon, badge }: NavItem) => {
    const { setOpenMobile } = useSidebar();
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarMenuItem key={title}>
            <SidebarMenuButton
                asChild
                isActive={isCurrentUrl(href)}
                tooltip={{ children: title }}
            >
                <Link href={href} onClick={() => setOpenMobile(false)} prefetch>
                    {Icon && <Icon />}
                    <span>{title}</span>
                </Link>
            </SidebarMenuButton>

            {badge !== undefined && badge > 0 && (
                <SidebarMenuBadge
                    className={cn(
                        "h-5 min-w-5 rounded-full bg-destructive px-1.5 text-[11px] font-semibold text-white shadow-sm",
                        "peer-hover/menu-button:text-white peer-data-[active=true]/menu-button:text-white",
                    )}
                >
                    {badge > 99 ? "99+" : badge}
                </SidebarMenuBadge>
            )}
        </SidebarMenuItem>
    );
};

export default SingleNavMain;
