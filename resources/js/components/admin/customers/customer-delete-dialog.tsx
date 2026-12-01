import { useForm } from "@inertiajs/react";
import { LoaderCircle } from "lucide-react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import operator from "@/routes/operator";
import type { AdminCustomer } from "@/types/admin-customers";

type DeletableCustomer = Pick<
    AdminCustomer,
    "uuid" | "name" | "orderCount"
>;

export function CustomerDeleteDialog({
    open,
    onOpenChange,
    customer,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    customer: DeletableCustomer | null;
}) {
    const {
        delete: destroy,
        processing,
        errors,
    } = useForm<{ customer: string; error: string }>({
        customer: "",
        error: "",
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!customer) {
            return;
        }

        destroy(operator.customers.destroy(customer.uuid).url, {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md" showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>Delete customer?</DialogTitle>
                    <DialogDescription>
                        {customer ? (
                            <>
                                <span className="font-medium text-foreground">
                                    {customer.name}
                                </span>{" "}
                                will be permanently removed. Their{" "}
                                {customer.orderCount === 1
                                    ? "order"
                                    : `${customer.orderCount} orders`}{" "}
                                will stay in the order book. This cannot be
                                undone.
                            </>
                        ) : (
                            "This customer will be permanently removed."
                        )}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} noValidate>
                    {(errors.customer || errors.error) && (
                        <p className="mb-4 text-sm text-destructive">
                            {errors.customer ?? errors.error}
                        </p>
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            id="confirm-delete-customer"
                            type="submit"
                            variant="destructive"
                            disabled={processing || !customer}
                        >
                            {processing && (
                                <LoaderCircle className="animate-spin" />
                            )}
                            Delete customer
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
