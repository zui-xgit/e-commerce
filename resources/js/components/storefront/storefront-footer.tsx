import { Link, usePage } from "@inertiajs/react";
import {
    ArrowRight,
    Clock3,
    Facebook,
    Instagram,
    Linkedin,
    Mail,
    MessageCircle,
    Music2,
    Phone,
    ShoppingBag,
    Youtube,
} from "lucide-react";
import type { ReactNode } from "react";
import { useCan } from "@/hooks/use-can";
import { useSiteSettings } from "@/hooks/use-site-settings";
import type { SharedPageProps } from "@/types/inertia-config";
import { Authentication } from "./authentication";
import { Container } from "./container";
import { LanguagePopover } from "./language-popover";
import { MonthlyDealsDialog } from "./dialogs/monthly-deals-dialog";
import { useIsMobile } from "@/hooks/use-mobile";

const linkClassName =
    "flex min-h-11 w-fit items-center rounded-sm text-sm font-semibold text-ink-muted transition-colors hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface-alt";

type FooterLink = {
    label: string;
    href: string;
};

type FooterNavProps = {
    id: string;
    title: string;
    links: FooterLink[];
    children?: ReactNode;
};

function FooterNav({ id, title, links, children }: FooterNavProps) {
    const headingId = `footer-${id}-heading`;

    return (
        <nav aria-labelledby={headingId}>
            <h3
                id={headingId}
                className="font-display text-sm font-extrabold tracking-tight text-ink"
            >
                {title}
            </h3>
            <ul className="mt-3 space-y-0.5">
                {links.map(({ label, href }) => (
                    <li key={`${label}-${href}`}>
                        <Link href={href} className={linkClassName}>
                            {label}
                        </Link>
                    </li>
                ))}
                {children ? <li>{children}</li> : null}
            </ul>
        </nav>
    );
}

export default function StorefrontFooter() {
    const { auth } = usePage<SharedPageProps>().props;
    const { hasRole } = useCan();
    const settings = useSiteSettings();
    const isCustomer = Boolean(auth.user) && hasRole("customer");

    const socialLinks: { label: string; href: string; icon: ReactNode }[] = [];

    const isMobile = useIsMobile();

    if (settings.whatsapp_number) {
        socialLinks.push({
            label: "Chat on WhatsApp",
            href: `https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}`,
            icon: <MessageCircle aria-hidden="true" className="size-5" />,
        });
    }
    if (settings.facebook_url) {
        socialLinks.push({
            label: "ShopHub on Facebook",
            href: settings.facebook_url,
            icon: <Facebook aria-hidden="true" className="size-5" />,
        });
    }
    if (settings.instagram_url) {
        socialLinks.push({
            label: "ShopHub on Instagram",
            href: settings.instagram_url,
            icon: <Instagram aria-hidden="true" className="size-5" />,
        });
    }
    if (settings.twitter_url) {
        socialLinks.push({
            label: "ShopHub on X",
            href: settings.twitter_url,
            icon: <Music2 aria-hidden="true" className="size-5" />,
        });
    }
    if (settings.youtube_url) {
        socialLinks.push({
            label: "ShopHub on YouTube",
            href: settings.youtube_url,
            icon: <Youtube aria-hidden="true" className="size-5" />,
        });
    }
    if (settings.tiktok_url) {
        socialLinks.push({
            label: "ShopHub on TikTok",
            href: settings.tiktok_url,
            icon: <Music2 aria-hidden="true" className="size-5" />,
        });
    }

    const contactRows: {
        label: string;
        href?: string;
        icon: ReactNode;
    }[] = [];

    if (settings.contact_phone) {
        contactRows.push({
            label: settings.contact_phone,
            href: `tel:${settings.contact_phone.replace(/[^\d+]/g, "")}`,
            icon: <Phone aria-hidden="true" className="size-4 shrink-0" />,
        });
    }
    if (settings.contact_email) {
        contactRows.push({
            label: settings.contact_email,
            href: `mailto:${settings.contact_email}`,
            icon: <Mail aria-hidden="true" className="size-4 shrink-0" />,
        });
    }
    if (settings.business_hours) {
        contactRows.push({
            label: settings.business_hours,
            icon: <Clock3 aria-hidden="true" className="size-4 shrink-0" />,
        });
    }

    return (
        <footer className="mt-12 border-t border-line bg-surface-alt sm:mt-16">
            {!isMobile && (
                <Container>
                    <section
                        aria-labelledby="monthly-deals-heading"
                        className="relative overflow-hidden rounded-3xl bg-brand-deep px-5 py-6 text-surface sm:px-8 sm:py-8"
                    >
                        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
                            <div className="max-w-xl">
                                <h2
                                    id="monthly-deals-heading"
                                    className="font-display text-2xl leading-[1.05] font-extrabold text-balance tracking-tight sm:text-3xl"
                                >
                                    Monthly deals, minus the noise.
                                </h2>
                                <p className="mt-2 max-w-md text-sm leading-relaxed text-mint-soft sm:text-base">
                                    One short email a month with fresh picks
                                    from the catalogue.
                                </p>
                            </div>
                            <MonthlyDealsDialog>
                                <button
                                    type="button"
                                    aria-label="Sign up for monthly deals"
                                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-mint px-5 text-sm font-extrabold text-ink transition-[filter,box-shadow] hover:brightness-95 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-2 focus-visible:ring-offset-brand-deep motion-reduce:transition-none sm:w-auto"
                                >
                                    Sign up for deals
                                    <ArrowRight
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                </button>
                            </MonthlyDealsDialog>
                        </div>
                    </section>
                </Container>
            )}

            <Container className="grid gap-y-9 pt-9 pb-8 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-5 lg:gap-x-8 lg:pt-12">
                <div className="sm:col-span-2 lg:col-span-1">
                    <Link
                        href="/"
                        className="flex min-h-11 w-fit items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface-alt"
                    >
                        <span className="flex size-9 items-center justify-center rounded-xl bg-brand text-surface">
                            <ShoppingBag
                                aria-hidden="true"
                                className="size-5"
                            />
                        </span>
                        <span className="font-display text-xl leading-tight font-extrabold text-brand tracking-tight  uppercase">
                            {settings.site_name}
                        </span>
                    </Link>

                    {settings.site_tagline ? (
                        <p className="mt-3 max-w-sm text-pretty text-sm leading-relaxed text-ink-muted">
                            {settings.site_tagline}
                        </p>
                    ) : null}

                    {contactRows.length > 0 ? (
                        <address className="mt-4 space-y-1.5 not-italic">
                            {contactRows.map(({ label, href, icon }) => (
                                <div
                                    key={label}
                                    className="flex items-start gap-2 text-sm leading-relaxed"
                                >
                                    <span className="mt-0.5 text-brand-deep">
                                        {icon}
                                    </span>
                                    {href ? (
                                        <a
                                            href={href}
                                            className="font-semibold text-ink-muted underline-offset-4 transition-colors hover:text-brand-deep hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface-alt"
                                        >
                                            {label}
                                        </a>
                                    ) : (
                                        <span className="font-semibold text-ink-muted">
                                            {label}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </address>
                    ) : null}

                    {socialLinks.length > 0 ? (
                        <div className="mt-5">
                            <h3 className="font-display text-sm font-extrabold tracking-tight text-ink">
                                Follow &amp; chat
                            </h3>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {socialLinks.map(({ label, href, icon }) => (
                                    <a
                                        key={label}
                                        href={href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={label}
                                        className="flex size-11 items-center justify-center rounded-xl border border-line bg-surface text-brand-deep transition-[border-color,box-shadow] hover:border-brand hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface-alt"
                                    >
                                        {icon}
                                    </a>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:col-span-2 sm:grid-cols-4 lg:col-span-4">
                    <FooterNav
                        id="shop"
                        title="Shop"
                        links={[
                            { label: "Shop all", href: "/products" },
                            { label: "Your cart", href: "/cart" },
                            { label: "About us", href: "/about" },
                        ]}
                    />

                    <FooterNav
                        id="help"
                        title="Help"
                        links={[
                            { label: "FAQ", href: "/faq" },
                            { label: "Contact us", href: "/contact" },
                            {
                                label: "Shipping policy",
                                href: "/policies/shipping",
                            },
                        ]}
                    />

                    <FooterNav
                        id="policies"
                        title="Policies"
                        links={[
                            {
                                label: "Privacy policy",
                                href: "/policies/privacy",
                            },
                            {
                                label: "Refund policy",
                                href: "/policies/refund",
                            },
                            {
                                label: "Terms of service",
                                href: "/policies/terms",
                            },
                        ]}
                    />

                    {isCustomer ? (
                        <FooterNav
                            id="account"
                            title="Account"
                            links={[
                                {
                                    label: "Orders",
                                    href: "/account/orders",
                                },
                                {
                                    label: "Profile",
                                    href: "/account/profile",
                                },
                                {
                                    label: "Addresses",
                                    href: "/account/addresses",
                                },
                            ]}
                        />
                    ) : auth.user ? null : (
                        <FooterNav id="account" title="Account" links={[]}>
                            <Authentication>
                                <button
                                    type="button"
                                    aria-label="Log in or register"
                                    className={`${linkClassName} cursor-pointer`}
                                >
                                    Log in or register
                                </button>
                            </Authentication>
                        </FooterNav>
                    )}
                </div>
            </Container>

            <Container className="flex flex-col gap-3 border-t border-line py-5 text-xs font-semibold text-ink-muted sm:flex-row sm:items-center sm:justify-between">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-mint"
                    />
                    <span>Prices in {settings.currency}</span>
                    {settings.business_hours ? (
                        <>
                            <span aria-hidden="true">·</span>
                            <span>Hours {settings.business_hours}</span>
                        </>
                    ) : null}
                </p>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <p>Storefront preview</p>
                    <LanguagePopover />
                </div>
            </Container>
        </footer>
    );
}
