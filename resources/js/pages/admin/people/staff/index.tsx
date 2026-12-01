import { Head, router, usePage } from "@inertiajs/react";
import {
    Eye,
    LoaderCircle,
    MoreHorizontal,
    Pencil,
    Plus,
    Trash2,
    Users,
} from "lucide-react";
import { useState } from "react";
import Heading from "@/components/heading";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format-date";
import operator from "@/routes/operator";
import { SharedPageProps } from "@/types/inertia-config";
import CreateStaffDialog from "@/components/admin/staff/create-staff-dialog";
import { StaffMember, StaffMemberPageProps } from "@/types/admin-staff";

function StaffActions({
    member,
    onView,
    onDelete,
    available_permissions,
    available_roles,
}: {
    member: StaffMember;
    onView: () => void;
    onDelete: () => void;
    available_permissions: string[];
    available_roles: string[];
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 shrink-0"
                    aria-label={`Actions for ${member.name}`}
                    onClick={(event) => event.stopPropagation()}
                >
                    <MoreHorizontal />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                onClick={(event) => event.stopPropagation()}
            >
                <DropdownMenuItem onClick={onView}>
                    <Eye />
                    View profile
                </DropdownMenuItem>
                <CreateStaffDialog
                    available_permissions={available_permissions}
                    available_roles={available_roles}
                >
                    <DropdownMenuItem>
                        <Pencil />
                        Edit member
                    </DropdownMenuItem>
                </CreateStaffDialog>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={onDelete}
                >
                    <Trash2 />
                    Remove member
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export default function StaffMemberPage({
    staffMembers,
    count,
    availablePermissions,
    availableRoles,
}: StaffMemberPageProps) {
    const [deleting, setDeleting] = useState<StaffMember | null>(null);
    const [removing, setRemoving] = useState(false);

    const openMember = (uuid: string) =>
        router.visit(operator.staff.show(uuid).url);

    const remove = () => {
        if (!deleting) {
            return;
        }

        setRemoving(true);
        router.delete(operator.staff.destroy(deleting.uuid).url, {
            preserveScroll: true,
            onFinish: () => setRemoving(false),
            onSuccess: () => setDeleting(null),
        });
    };

    const goToPage = (url: string | null) => {
        if (url) {
            router.visit(url, {
                preserveState: true,
                preserveScroll: true,
            });
        }
    };

    const from =
        staffMembers.total === 0
            ? 0
            : (staffMembers.current_page - 1) * staffMembers.per_page + 1;
    const to = Math.min(
        staffMembers.current_page * staffMembers.per_page,
        staffMembers.total,
    );

    const { auth } = usePage<SharedPageProps>().props;
    return (
        <>
            <Head title="Staff members" />

            <div className="w-full space-y-4">
                <header className="flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                        <Heading
                            title="Staff members"
                            description="People who help run the store. Customers are not listed here."
                        />
                        <p className="text-xs text-muted-foreground tabular-nums">
                            {count} {count === 1 ? "person" : "people"}
                        </p>
                    </div>
                    <CreateStaffDialog
                        available_permissions={availablePermissions}
                        available_roles={availableRoles}
                    >
                        <Button
                            id="add-staff-member"
                            className="w-full sm:w-auto"
                        >
                            <Plus />
                            Add staff member
                        </Button>
                    </CreateStaffDialog>
                </header>

                {staffMembers.total === 0 ? (
                    <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
                        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                            <Users className="size-6 text-muted-foreground" />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-base font-semibold">
                                No staff members yet
                            </h2>
                            <p className="mx-auto max-w-sm text-sm text-muted-foreground">
                                Add someone who helps run the store and they
                                will appear here.
                            </p>
                        </div>
                        <CreateStaffDialog
                            available_permissions={availablePermissions}
                            available_roles={availableRoles}
                        >
                            <Button variant="outline">
                                Add the first member
                            </Button>
                        </CreateStaffDialog>
                    </Card>
                ) : (
                    <Card className="gap-0 overflow-hidden py-0">
                        <div className="hidden sm:block">
                            <Table className="[&_td]:py-3 [&_th]:h-12">
                                <TableHeader>
                                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                                        <TableHead className="min-w-52 pl-4">
                                            Member
                                        </TableHead>
                                        <TableHead>Roles</TableHead>
                                        <TableHead>Joined</TableHead>
                                        <TableHead className="w-12 pr-4">
                                            <span>Actions</span>
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {staffMembers.data.map((member) => (
                                        <TableRow
                                            key={member.uuid}
                                            className="cursor-pointer"
                                            onClick={() =>
                                                openMember(member.uuid)
                                            }
                                        >
                                            <TableCell className="pl-4 font-medium">
                                                <div className="space-y-0.5">
                                                    <div className=" flex items-center gap-3">
                                                        <p>{member.name}</p>
                                                        {auth.user?.uuid ===
                                                            member.uuid && (
                                                            <Badge className="py-0 text-xs font-extrabold">
                                                                you
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-xs font-normal text-muted-foreground">
                                                        {member.email}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap gap-1">
                                                    {member.roles.length > 0 ? (
                                                        member.roles.map(
                                                            (role) => (
                                                                <Badge
                                                                    key={role}
                                                                    variant="secondary"
                                                                    className="capitalize"
                                                                >
                                                                    {role}
                                                                </Badge>
                                                            ),
                                                        )
                                                    ) : (
                                                        <Badge variant="outline">
                                                            No role
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground">
                                                {formatDate(member.joinedAt)}
                                            </TableCell>
                                            <TableCell
                                                className="pr-4 text-right"
                                                onClick={(event) =>
                                                    event.stopPropagation()
                                                }
                                            >
                                                <StaffActions
                                                    member={member}
                                                    onView={() =>
                                                        openMember(member.uuid)
                                                    }
                                                    onDelete={() =>
                                                        setDeleting(member)
                                                    }
                                                    available_permissions={
                                                        availablePermissions
                                                    }
                                                    available_roles={
                                                        availableRoles
                                                    }
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>

                        <ul className="sm:hidden">
                            {staffMembers.data.map((member) => (
                                <li
                                    key={member.uuid}
                                    className="flex items-center gap-2 border-b px-4 py-3 last:border-b-0"
                                >
                                    <button
                                        type="button"
                                        className="min-w-0 flex-1 text-left"
                                        onClick={() => openMember(member.uuid)}
                                    >
                                        <span className="block truncate text-sm font-medium">
                                            {member.name}
                                        </span>
                                        <span className="mt-1 block truncate text-xs text-muted-foreground">
                                            {member.email}
                                        </span>
                                        <span className="mt-1 block text-xs text-muted-foreground">
                                            Joined {formatDate(member.joinedAt)}
                                        </span>
                                    </button>
                                    <div className="flex shrink-0 items-center gap-2">
                                        <div className="flex flex-wrap justify-end gap-1">
                                            {member.roles.length > 0 ? (
                                                member.roles.map((role) => (
                                                    <Badge
                                                        key={role}
                                                        variant="secondary"
                                                        className="capitalize"
                                                    >
                                                        {role}
                                                    </Badge>
                                                ))
                                            ) : (
                                                <Badge variant="outline">
                                                    No role
                                                </Badge>
                                            )}
                                        </div>
                                        <StaffActions
                                            member={member}
                                            onView={() =>
                                                openMember(member.uuid)
                                            }
                                            onDelete={() => setDeleting(member)}
                                            available_permissions={
                                                availablePermissions
                                            }
                                            available_roles={availableRoles}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-muted-foreground tabular-nums">
                                Showing {from}–{to} of {staffMembers.total}
                            </p>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={staffMembers.current_page <= 1}
                                    onClick={() =>
                                        goToPage(
                                            staffMembers.links[0]?.url ?? null,
                                        )
                                    }
                                >
                                    Previous
                                </Button>
                                <span className="px-1 text-xs text-muted-foreground tabular-nums">
                                    {staffMembers.current_page} /{" "}
                                    {staffMembers.last_page}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                        staffMembers.current_page >=
                                        staffMembers.last_page
                                    }
                                    onClick={() =>
                                        goToPage(
                                            staffMembers.links[
                                                staffMembers.links.length - 1
                                            ]?.url ?? null,
                                        )
                                    }
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    </Card>
                )}
            </div>

            <Dialog
                open={deleting !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeleting(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Remove this staff member?</DialogTitle>
                        <DialogDescription>
                            {deleting?.name} will lose access to the admin
                            workspace. This cannot be undone.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full sm:w-auto"
                            disabled={removing}
                            onClick={() => setDeleting(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            className="w-full sm:w-auto"
                            disabled={removing}
                            onClick={remove}
                        >
                            {removing && (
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

StaffMemberPage.layout = {
    breadcrumbs: [{ title: "Staff members", href: operator.staff.index().url }],
};
