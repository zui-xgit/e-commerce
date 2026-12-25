import { Head, router } from "@inertiajs/react";
import { ImageIcon, LoaderCircle, Pencil, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BackButton } from "@/components/admin/back-button";
import { BannerFormDialog } from "@/components/admin/banners/banner-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/format-date";
import operator from "@/routes/operator";
import type { AdminBannerDetail } from "@/types/admin-banners";

function Detail({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div className="grid gap-1 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="min-w-0 text-sm font-medium">{value}</dd>
        </div>
    );
}

export default function BannerShow({ banner }: { banner: AdminBannerDetail }) {
    const [editing, setEditing] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [loading, setLoading] = useState(false);

    const remove = () => {
        setLoading(true);
        router.delete(operator.banners.destroy(banner.uuid).url, {
            preserveScroll: true,
            onFinish: () => setLoading(false),
            onSuccess: () => setConfirmingDelete(false),
        });
    };

    return (
        <>
            <Head title={banner.title} />

            <div className="w-full space-y-4">
                <div className="flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <BackButton className="mt-0.5" />
                        <div className="space-y-1">
                            <h1 className="text-xl font-semibold tracking-tight">
                                {banner.title}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Storefront banner details and preview.
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Button
                            onClick={() => setEditing(true)}
                            variant="outline"
                            className="w-full sm:w-auto"
                        >
                            <Pencil />
                            Edit banner
                        </Button>
                        <Button
                            variant="outline"
                            className="w-full text-red-600 dark:text-red-400 hover:bg-destructive/10 hover:text-destructive sm:w-auto"
                            onClick={() => setConfirmingDelete(true)}
                        >
                            <Trash2 />
                            Delete
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
                    <Card className="gap-0 overflow-hidden py-0">
                        <CardHeader className="border-b px-6 py-4">
                            <CardTitle className="text-base">
                                Banner image
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 sm:p-6">
                            {banner.image_url ? (
                                <div className="overflow-hidden rounded-lg border bg-muted/30">
                                    <img
                                        src={banner.image_url}
                                        alt={banner.title}
                                        className="aspect-[16/7] w-full object-cover"
                                        loading="eager"
                                        decoding="async"
                                    />
                                </div>
                            ) : (
                                <div className="flex aspect-[16/7] flex-col items-center justify-center gap-3 rounded-lg border border-dashed bg-muted/30 text-center">
                                    <div className="flex size-11 items-center justify-center rounded-lg border bg-background">
                                        <ImageIcon className="size-5 text-muted-foreground" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium">
                                            No image available
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Edit this banner to upload an image.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="gap-0 py-0">
                        <CardHeader className="border-b px-6 py-4">
                            <CardTitle className="text-base">
                                Banner details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="px-6 py-5">
                            <dl className="space-y-4">
                                <Detail
                                    label="Status"
                                    value={
                                        <Badge
                                            variant={
                                                banner.is_active
                                                    ? "default"
                                                    : "secondary"
                                            }
                                        >
                                            {banner.is_active
                                                ? "Active"
                                                : "Inactive"}
                                        </Badge>
                                    }
                                />
                                <Detail
                                    label="Sort order"
                                    value={
                                        <span className="tabular-nums">
                                            {banner.sort_order}
                                        </span>
                                    }
                                />
                                <Detail
                                    label="Created"
                                    value={
                                        banner.created_at
                                            ? formatDate(banner.created_at)
                                            : "—"
                                    }
                                />
                                <Detail
                                    label="Updated"
                                    value={
                                        banner.updated_at
                                            ? formatDate(banner.updated_at)
                                            : "—"
                                    }
                                />
                                <Detail
                                    label="UUID"
                                    value={
                                        <span className="font-mono text-xs break-all">
                                            {banner.uuid}
                                        </span>
                                    }
                                />
                            </dl>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <BannerFormDialog
                open={editing}
                onOpenChange={setEditing}
                banner={banner}
            />

            <Dialog open={confirmingDelete} onOpenChange={setConfirmingDelete}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete this banner?</DialogTitle>
                        <DialogDescription>
                            “{banner.title}” and its image will be permanently
                            removed from the storefront. This cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full sm:w-auto"
                            disabled={loading}
                            onClick={() => setConfirmingDelete(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            className="w-full sm:w-auto"
                            disabled={loading}
                            onClick={remove}
                        >
                            {loading && (
                                <LoaderCircle className="animate-spin" />
                            )}
                            Delete banner
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

BannerShow.layout = {
    breadcrumbs: [
        {
            title: "Banners",
            href: operator.banners.index().url,
        },
        {
            title: "Details",
            href: "#",
        },
    ],
};
