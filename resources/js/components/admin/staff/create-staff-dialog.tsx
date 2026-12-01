import { useForm, usePage } from "@inertiajs/react";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StaffMember } from "@/types/admin-staff";
import PasswordInput from "@/components/password-input";
import operator from "@/routes/operator";

type UseFormProps = {
    name: string;
    email: string;
    role: string;
    permissions: string[];
    password: string;
    password_confirmation: string;
};

function Field({
    label,
    htmlFor,
    error,
    hint,
    children,
}: {
    label: string;
    htmlFor: string;
    error?: string;
    hint?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={htmlFor}>{label}</Label>
            {children}
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}

export default function CreateStaffDialog({
    children,
    staffMember = null,
    available_roles,
    available_permissions,
}: {
    children: React.ReactNode;
    staffMember?: StaffMember | null;
    available_roles: string[];
    available_permissions: string[];
}) {
    const [open, setOpen] = useState(false);
    const { data, setData, post, put, errors, processing, reset } =
        useForm<UseFormProps>({
            name: staffMember?.name ?? "",
            email: staffMember?.email ?? "",
            role: staffMember?.roles[0] ?? "",
            permissions: staffMember?.permissions ?? [],
            password: "",
            password_confirmation: "",
        });

    const togglePermission = (permission: string) => {
        setData(
            "permissions",
            data.permissions.includes(permission)
                ? data.permissions.filter((p) => p !== permission)
                : [...data.permissions, permission],
        );
    };

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (staffMember) {
            put(operator.staff.update({ user: staffMember.uuid }).url, {
                preserveScroll: true,
                onSuccess: () => setOpen(false),
            });
        } else {
            post(operator.staff.store().url, {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    setOpen(false);
                },
            });
        }

        console.log(data);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent
                className="max-h-[92vh] overflow-y-auto sm:max-w-4xl"
                onInteractOutside={(event) => event.preventDefault()}
            >
                <DialogHeader>
                    <DialogTitle>
                        {staffMember ? "Edit staff member" : "Add staff member"}
                    </DialogTitle>
                    <DialogDescription>
                        {staffMember
                            ? "Update their account details. Leave the password fields blank to keep the current password."
                            : "Create an account, choose a role and grant optional permissions."}
                    </DialogDescription>
                </DialogHeader>

                <form className="grid gap-5" onSubmit={submit}>
                    <div className="grid gap-4 md:grid-cols-2">
                        <Field
                            label="Full name"
                            htmlFor="staff-name"
                            error={errors.name}
                        >
                            <Input
                                id="staff-name"
                                value={data.name}
                                onChange={(event) =>
                                    setData("name", event.target.value)
                                }
                                autoComplete="name"
                                placeholder={
                                    staffMember
                                        ? undefined
                                        : "e.g. Amina Hassan"
                                }
                                disabled={processing}
                            />
                        </Field>

                        <Field
                            label="Email"
                            htmlFor="staff-email"
                            error={errors.email}
                        >
                            <Input
                                id="staff-email"
                                type="email"
                                value={data.email}
                                onChange={(event) =>
                                    setData("email", event.target.value)
                                }
                                autoComplete="email"
                                placeholder={
                                    staffMember
                                        ? undefined
                                        : "amina@example.com"
                                }
                                disabled={processing}
                            />
                        </Field>

                        <Field
                            label={staffMember ? "New password" : "Password"}
                            htmlFor="staff-password"
                            error={errors.password}
                            hint={
                                staffMember
                                    ? "Optional. At least 8 characters."
                                    : "At least 8 characters. Share it with them securely."
                            }
                        >
                            <PasswordInput
                                id="staff-password"
                                value={data.password}
                                onChange={(event) =>
                                    setData("password", event.target.value)
                                }
                                autoComplete="new-password"
                                disabled={processing}
                            />
                        </Field>

                        <Field
                            label={
                                staffMember
                                    ? "Confirm new password"
                                    : "Confirm password"
                            }
                            htmlFor="staff-password-confirmation"
                            error={errors.password_confirmation}
                            hint="Make sure to confirm your password"
                        >
                            <PasswordInput
                                id="staff-password-confirmation"
                                value={data.password_confirmation}
                                onChange={(event) =>
                                    setData(
                                        "password_confirmation",
                                        event.target.value,
                                    )
                                }
                                autoComplete="new-password"
                                disabled={processing}
                            />
                        </Field>
                    </div>

                    {/* ROLES AND PERMISSIONS */}
                    <div className="grid gap-4 md:grid-cols-2 ">
                        <div>
                            <Field
                                label="Role"
                                htmlFor="staff-roles"
                                error={errors.role}
                                hint="Choose one role. Admin includes every permission."
                            >
                                <div
                                    id="staff-roles"
                                    className="grid max-h-40 gap-3 overflow-y-auto rounded-md border p-3"
                                >
                                    {available_roles.length > 0 ? (
                                        available_roles.map((role) => (
                                            <label
                                                key={role}
                                                className="flex cursor-pointer items-center gap-2"
                                            >
                                                <Checkbox
                                                    checked={data.role === role}
                                                    disabled={processing}
                                                    onCheckedChange={() =>
                                                        setData((prev) => ({
                                                            ...prev,
                                                            role,
                                                            permissions:
                                                                role === "admin"
                                                                    ? []
                                                                    : prev.permissions,
                                                        }))
                                                    }
                                                />
                                                <span className="text-sm capitalize">
                                                    {role}
                                                </span>
                                            </label>
                                        ))
                                    ) : (
                                        <p className="text-xs text-muted-foreground">
                                            No roles available.
                                        </p>
                                    )}
                                </div>
                            </Field>
                        </div>

                        {data.role === "admin" ? (
                            <div className="flex flex-col justify-center gap-1 rounded-md border bg-muted/40 p-4">
                                <p className="text-sm font-medium">
                                    All permissions included
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Admin accounts already have every
                                    permission, so direct permissions are not
                                    needed.
                                </p>
                            </div>
                        ) : (
                            <Field
                                label="Permissions"
                                htmlFor="staff-permissions"
                                error={errors.permissions}
                                hint="Optional. Direct permissions are added to the ones from their role."
                            >
                                <div
                                    id="staff-permissions"
                                    className="grid gap-3 overflow-y-auto rounded-md border p-4 sm:grid-cols-2"
                                >
                                    {available_permissions.length > 0 ? (
                                        available_permissions.map(
                                            (permission) => (
                                                <label
                                                    key={permission}
                                                    className="flex cursor-pointer items-center gap-2 py-1"
                                                >
                                                    <Checkbox
                                                        checked={data.permissions.includes(
                                                            permission,
                                                        )}
                                                        disabled={processing}
                                                        onCheckedChange={() =>
                                                            togglePermission(
                                                                permission,
                                                            )
                                                        }
                                                    />
                                                    <span className="text-xs capitalize">
                                                        {permission}
                                                    </span>
                                                </label>
                                            ),
                                        )
                                    ) : (
                                        <p className="text-xs text-muted-foreground">
                                            No permissions available.
                                        </p>
                                    )}
                                </div>
                            </Field>
                        )}
                    </div>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full sm:w-auto"
                            disabled={processing}
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="w-full sm:w-auto"
                            disabled={processing}
                        >
                            {processing && (
                                <LoaderCircle className="animate-spin" />
                            )}
                            {staffMember ? "Save changes" : "Add member"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
