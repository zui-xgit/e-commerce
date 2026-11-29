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
import admin from "@/routes/admin";
import SingleNavMain from "./single-nav-main";
import { SharedPageProps } from "@/types/inertia-config";

const topItems: NavItem[] = [
    {
        title: "Overview",
        href: admin.overview(),
        icon: LayoutGrid,
    },
];

const storeItems: NavItem[] = [
    { title: "Orders", href: admin.orders.index().url, icon: ShoppingBag },
    { title: "Categories", href: admin.categories.index().url, icon: Tags },
    { title: "Products", href: admin.products.index().url, icon: Package },
];

const peopleItems: NavItem[] = [
    { title: "Customers", href: admin.customers.index().url, icon: Users },
    { title: "Staff", href: admin.staff.index().url, icon: UserCog },
];

const contentItems: NavItem[] = [
    { title: "Banners", href: admin.banners.index().url, icon: ImageIcon },
    { title: "Media", href: "#", icon: Images },
];

const settingsItems: NavItem[] = [
    {
        title: "Site",
        href: admin.siteSettings.edit().url,
        icon: Store,
    },
    {
        title: "Notifications",
        href: admin.notifications().url,
        icon: Bell,
    },
    {
        title: "Logs",
        href: admin.logs().url,
        icon: ScrollText,
    },
];

export function AppSidebar() {
    const { auth } = usePage<SharedPageProps>().props;
    const unreadNotificationsCount = auth.unreadNotificationsCount;
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={admin.overview()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={topItems} />
                <NavMain groupLable="Store" items={storeItems} />
                <NavMain groupLable="People" items={peopleItems} />
                <NavMain groupLable="Content" items={contentItems} />

                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>Settings</SidebarGroupLabel>
                    <SidebarMenu>
                        <SingleNavMain
                            title="Site"
                            href={admin.siteSettings.edit()}
                            icon={Store}
                        />
                        <SingleNavMain
                            title="Notifications"
                            href={admin.notifications()}
                            icon={Bell}
                            badge={unreadNotificationsCount}
                        />
                        <SingleNavMain
                            title="Logs"
                            href={admin.logs()}
                            icon={ScrollText}
                        />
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
