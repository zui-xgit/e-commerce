import AppLogoIcon from "@/components/app-logo-icon";
import { useSiteSettings } from "@/hooks/use-site-settings";

export default function AppLogo() {
    const settings = useSiteSettings();
    const site_name = settings.site_name;

    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                <AppLogoIcon className="size-5 fill-current text-white dark:text-black" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">
                    {site_name}
                </span>
            </div>
        </>
    );
}
