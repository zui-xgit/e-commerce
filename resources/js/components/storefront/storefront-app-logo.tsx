import { useSiteSettings } from "@/hooks/use-site-settings";
import AppLogoIcon from "@/components/app-logo-icon";
import { Link } from "@inertiajs/react";
import { home } from "@/routes";

const StorefrontAppLogo = () => {
    const { site_name, site_logo } = useSiteSettings();

    return (
        <>
            <Link href={home()} className="flex items-center gap-2" prefetch>
                {site_logo ? (
                    <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-neutral-200 bg-white p-0.5 shadow-sm dark:border-white/10 dark:bg-neutral-100">
                        <img
                            src={site_logo}
                            alt={`${site_name} logo`}
                            loading="lazy"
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
                <span className="font-display text-sm font-extrabold tracking-tight sm:text-xl">
                    {/* SHOP<span className="text-brand">HUB</span> */}
                    <span className="text-brand uppercase">{site_name}</span>
                </span>
            </Link>
        </>
    );
};

export default StorefrontAppLogo;
