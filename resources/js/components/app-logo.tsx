import AppLogoIcon from "@/components/app-logo-icon";
import { useSiteSettings } from "@/hooks/use-site-settings";

export default function AppLogo() {
    const { site_name, site_logo } = useSiteSettings();
    return (
        <>
            {site_logo ? (
                <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-neutral-200 bg-white p-0.5 shadow-sm dark:border-white/10 dark:bg-neutral-100">
                    <img
                        src={site_logo}
                        alt={`${site_name} logo`}
                        className="size-full object-contain"
                    />
                </div>
            ) : (
                <>
                    <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                        <AppLogoIcon className="size-5 fill-current text-white dark:text-black" />
                    </div>
                </>
            )}
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold">
                    {site_name}
                </span>
            </div>
        </>
    );
}
