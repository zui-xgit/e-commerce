import { Head, router, usePage } from "@inertiajs/react";
import { AlertTriangle, LoaderCircle, Pencil, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BackButton } from "@/components/admin/back-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { StaffMemberShowProps } from "@/types/admin-staff";
import CreateStaffDialog from "@/components/admin/staff/create-staff-dialog";

function RoleBadges({ roles }: { roles: string[] }) {
    if (roles.length === 0) {
        return <Badge variant="outline">No role</Badge>;
    }

    return (
        <div className="flex flex-wrap gap-1.5">
            {roles.map((role) => (
                <Badge key={role} variant="secondary" className="capitalize">
                    {role}
                </Badge>
            ))}
        </div>
    );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div className="grid gap-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="min-w-0 text-sm font-medium break-words">{value}</dd>
        </div>
    );
}

export default function StaffMemberShow({
    staffMember,
    availablePermissions,
    availableRoles,
}: StaffMemberShowProps) {
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [loading, setLoading] = useState(false);
    const hasStaffRole = staffMember.roles.includes("staff");

    const remove = () => {
        setLoading(true);
        router.delete(operator.staff.destroy(staffMember.uuid).url, {
            preserveScroll: true,
            onFinish: () => setLoading(false),
            onSuccess: () => setConfirmingDelete(false),
        });
    };

    return (
        <>
            <Head title={staffMember.name} />

            <div className="w-full space-y-5">
                <header className="flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                        <BackButton className="mt-0.5" />
                        <div className="min-w-0 space-y-2">
                            <div className="space-y-1">
                                <h1 className="text-xl font-semibold tracking-tight">
                                    {staffMember.name}
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    {staffMember.email}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                <RoleBadges roles={staffMember.roles} />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <CreateStaffDialog
                            available_permissions={availablePermissions}
                            available_roles={availableRoles}
                            staffMember={staffMember}
                        >
                            <Button
                                id="edit-staff-member"
                                variant="outline"
                                className="w-full sm:w-auto"
                            >
                                <Pencil />
                                Edit member
                            </Button>
                        </CreateStaffDialog>
                        <Button
                            id="delete-staff-member"
                            variant="outline"
                            className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto"
                            onClick={() => setConfirmingDelete(true)}
                        >
                            <Trash2 />
                            Remove
                        </Button>
                    </div>
                </header>

                <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
                    <div className="flex min-w-0 flex-col gap-5">
                        <Card className="gap-0 py-0">
                            <CardHeader className="border-b px-5 py-4">
                                <CardTitle className="text-base">
                                    Staff details
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-5 p-5 sm:grid-cols-2">
                                <dl className="space-y-3">
                                    <Detail
                                        label="Name"
                                        value={staffMember.name}
                                    />
                                    <Detail
                                        label="Email"
                                        value={staffMember.email}
                                    />
                                </dl>
                                <dl className="space-y-3 sm:border-l sm:pl-5">
                                    <Detail
                                        label="Joined"
                                        value={formatDate(staffMember.joinedAt)}
                                    />
                                    <Detail
                                        label="Roles"
                                        value={
                                            <RoleBadges
                                                roles={staffMember.roles}
                                            />
                                        }
                                    />
                                </dl>
                            </CardContent>
                        </Card>

                        {hasStaffRole && (
                            <Card className="gap-0 py-0">
                                <CardHeader className="flex flex-row items-start justify-between gap-4 border-b px-5 py-4">
                                    <div className="space-y-1">
                                        <CardTitle className="text-base">
                                            Permissions
                                        </CardTitle>
                                        <p className="text-xs text-muted-foreground">
                                            Everything this staff member can
                                            access
                                        </p>
                                    </div>
                                    <Badge
                                        variant="secondary"
                                        className="tabular-nums"
                                    >
                                        {staffMember.permissions.length}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="p-5">
                                    {staffMember.permissions.length === 0 ? (
                                        <p className="text-sm text-muted-foreground">
                                            No permissions assigned.
                                        </p>
                                    ) : (
                                        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                            {staffMember.permissions.map(
                                                (permission) => (
                                                    <li
                                                        key={permission}
                                                        className="flex min-w-0 items-center gap-2 rounded-md border bg-muted/30 px-3 py-2 text-sm"
                                                    >
                                                        <span
                                                            className="size-1.5 shrink-0 rounded-full bg-primary"
                                                            aria-hidden="true"
                                                        />
                                                        <span className="min-w-0 truncate capitalize">
                                                            {permission.replace(
                                                                /-/g,
                                                                " ",
                                                            )}
                                                        </span>
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    <Card className="gap-0 py-0">
                        <CardHeader className="border-b px-5 py-4">
                            <CardTitle className="text-base">
                                Workspace access
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 p-5">
                            <Detail label="Account type" value="Staff member" />
                            <Detail
                                label="Roles"
                                value={<RoleBadges roles={staffMember.roles} />}
                            />
                            {staffMember.roles.includes("admin") && (
                                <p className="text-xs text-muted-foreground">
                                    Admin role includes every permission.
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Dialog open={confirmingDelete} onOpenChange={setConfirmingDelete}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Remove this staff member?</DialogTitle>
                        <DialogDescription>
                            {staffMember.name} will lose access to the admin
                            workspace. This cannot be undone.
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
                            Remove member
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

StaffMemberShow.layout = {
    breadcrumbs: [
        { title: "Staff members", href: operator.staff.index().url },
        { title: "Profile", href: "#" },
    ],
};
