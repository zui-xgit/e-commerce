import { Link, usePage } from "@inertiajs/react";
import {
    Bell,
    ImageIcon,
    Images,
    LayoutGrid,
    Package,
    ScrollText,
    ShoppingBag,
    Store,
    Tags,
    UserCog,
    Users,
} from "lucide-react";
import AppLogo from "@/components/app-logo";
import { FooterToolbarSidebarMenu } from "@/components/footer-toolbar-sidebar-menu";
import { NavMain } from "@/components/nav-main";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { NavItem } from "@/types";
import SingleNavMain from "./single-nav-main";
import { SharedPageProps } from "@/types/inertia-config";
import operator from "@/routes/operator";
import { useCan } from "@/hooks/use-can";

const topItems: NavItem[] = [
    {
        title: "Overview",
        href: operator.overview(),
        icon: LayoutGrid,
    },
];

const storeItems: NavItem[] = [
    { title: "Orders", href: operator.orders.index().url, icon: ShoppingBag },
    { title: "Categories", href: operator.categories.index().url, icon: Tags },
    { title: "Products", href: operator.products.index().url, icon: Package },
];

// const peopleItems: NavItem[] = [
//     { title: "Customers", href: operator.customers.index().url, icon: Users },
//     { title: "Staff", href: operator.staff.index().url, icon: UserCog },
// ];

const contentItems: NavItem[] = [
    { title: "Banners", href: operator.banners.index().url, icon: ImageIcon },
    { title: "Media", href: "#", icon: Images },
];

const settingsItems: NavItem[] = [
    {
        title: "Site",
        href: operator.siteSettings.edit().url,
        icon: Store,
    },
    {
        title: "Notifications",
        href: operator.notifications().url,
        icon: Bell,
    },
    {
        title: "Logs",
        href: operator.logs().url,
        icon: ScrollText,
    },
];

export function AppSidebar() {
    const { auth } = usePage<SharedPageProps>().props;
    const unreadNotificationsCount = auth.unreadNotificationsCount;
    const { can, hasRole } = useCan();
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={operator.overview()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={topItems} />
                <NavMain groupLable="Store" items={storeItems} />

                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>People</SidebarGroupLabel>
                    <SidebarMenu>
                        <SingleNavMain
                            title="Customers"
                            href={operator.customers.index()}
                            icon={Users}
                        />
                        {hasRole("admin") && (
                            <SingleNavMain
                                title="Staff"
                                href={operator.staff.index()}
                                icon={UserCog}
                            />
                        )}
                    </SidebarMenu>
                </SidebarGroup>

                {can("manage-content") && (
                    <NavMain groupLable="Content" items={contentItems} />
                )}

                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>Settings</SidebarGroupLabel>
                    <SidebarMenu>
                        {can("manage-site-settings") && (
                            <SingleNavMain
                                title="Site"
                                href={operator.siteSettings.edit()}
                                icon={Store}
                            />
                        )}
                        <SingleNavMain
                            title="Notifications"
                            href={operator.notifications()}
                            icon={Bell}
                            badge={unreadNotificationsCount}
                        />

                        {can("view-logs") && (
                            <SingleNavMain
                                title="Logs"
                                href={operator.logs()}
                                icon={ScrollText}
                            />
                        )}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <FooterToolbarSidebarMenu />
                {/* <NavUser /> */}
            </SidebarFooter>
        </Sidebar>
    );
}
