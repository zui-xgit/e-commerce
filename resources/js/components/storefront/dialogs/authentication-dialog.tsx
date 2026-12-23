import { useState, type ReactElement } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { X } from "lucide-react";
import { AuthenticationContent } from "../authentication-content";

export function AuthenticationDialog({ children }: { children: ReactElement }) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>

            <DialogContent className="storefront block max-h-[90dvh] w-[calc(100vw-2rem)] max-w-[26.5rem] overflow-hidden rounded-[26px] border border-line bg-surface p-0 text-ink shadow-2xl shadow-ink/20 sm:max-w-[27rem]">
                <div>
                    {open && (
                        <AuthenticationContent
                            onSuccess={() => setOpen(false)}
                            className="max-h-[90dvh] overflow-y-auto px-6 pt-8 pb-7 sm:px-8 sm:pt-9 sm:pb-8"
                        />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
