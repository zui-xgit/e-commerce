import { useState, type ReactElement } from 'react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { X } from 'lucide-react';
import { AuthenticationContent } from '../authentication-content';

export function AuthenticationSheet({ children }: { children: ReactElement }) {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>{children}</SheetTrigger>

            <SheetContent
                side="bottom"
                showCloseButton={false}
                className="storefront max-h-[92dvh] w-full gap-0 overflow-hidden rounded-t-[28px] border-line bg-surface p-0 text-ink shadow-2xl shadow-ink/20"
            >
                <SheetHeader className="sr-only">
                    <SheetTitle>Sign in to ShopHub</SheetTitle>
                    <SheetDescription>
                        Sign in or create your ShopHub account.
                    </SheetDescription>
                </SheetHeader>

                <div
                    aria-hidden="true"
                    className="flex shrink-0 justify-center pt-3 pb-1"
                >
                    <span className="h-1.5 w-10 rounded-full bg-line" />
                </div>

                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close sheet"
                    className="absolute top-4 right-4 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-alt hover:text-ink focus-visible:ring-[3px] focus-visible:ring-brand/20 focus-visible:outline-none"
                >
                    <X aria-hidden="true" className="size-4" />
                </button>

                {open && (
                    <AuthenticationContent
                        onSuccess={() => setOpen(false)}
                        className="max-h-[calc(92dvh-96px)] min-h-0 overflow-y-auto overscroll-contain px-6 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
                    />
                )}
            </SheetContent>
        </Sheet>
    );
}
