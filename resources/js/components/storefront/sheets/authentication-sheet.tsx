import { useState, type ReactElement } from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { X } from "lucide-react";
import { AuthenticationContent } from "../authentication-content";

export function AuthenticationSheet({ children }: { children: ReactElement }) {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>{children}</SheetTrigger>

            <SheetContent
                side="bottom"
                className="storefront max-h-[92dvh] w-full gap-0 overflow-hidden rounded-t-[28px] border-line bg-surface p-0 text-ink shadow-2xl shadow-ink/20"
            >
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
