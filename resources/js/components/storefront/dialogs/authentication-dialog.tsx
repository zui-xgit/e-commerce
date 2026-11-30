import { useState, type ReactElement } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { X } from 'lucide-react';
import { AuthenticationContent } from '../authentication-content';

export function AuthenticationDialog({ children }: { children: ReactElement }) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>

            <DialogContent
                showCloseButton={false}
                className="storefront block max-h-[90dvh] w-[calc(100vw-2rem)] max-w-[26.5rem] overflow-hidden rounded-[26px] border border-line bg-surface p-0 text-ink shadow-2xl shadow-ink/20 sm:max-w-[27rem]"
            >
                <DialogHeader className="sr-only">
                    <DialogTitle>Sign in to ShopHub</DialogTitle>
                    <DialogDescription>
                        Sign in or create your ShopHub account.
                    </DialogDescription>
                </DialogHeader>

                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close dialog"
                    className="absolute top-4 right-4 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-alt hover:text-ink focus-visible:ring-[3px] focus-visible:ring-brand/20 focus-visible:outline-none"
                >
                    <X aria-hidden="true" className="size-4" />
                </button>

                {open && (
                    <AuthenticationContent
                        onSuccess={() => setOpen(false)}
                        className="max-h-[90dvh] overflow-y-auto px-6 pt-8 pb-7 sm:px-8 sm:pt-9 sm:pb-8"
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}
