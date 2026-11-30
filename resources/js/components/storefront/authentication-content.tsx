import { useEffect, useRef, useState, type FormEvent } from "react";
import { request } from "@/routes/password";
import { store as loginStore } from "@/routes/login";
import { store as registerStore } from "@/routes/register";

import { Link, useForm } from "@inertiajs/react";
import { ShoppingBag } from "lucide-react";
import { Input, PasswordInput } from "@/components/storefront/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import icons from "@/assets/icons";
import { PortalLoader } from "../portal-loader";
import oauth from "@/routes/oauth";
import InputError from "../input-error";
import { Button } from "../ui/button";

type AuthMode = "login" | "register";
type LoginStep = "email" | "password";

function SocialButton({
    loading,
    onClick,
}: {
    loading: boolean;
    onClick: () => void;
}) {
    return (
        <a
            href={oauth.google().url}
            aria-disabled={loading}
            aria-busy={loading}
            tabIndex={loading ? -1 : 0}
            onClick={(e) => {
                if (loading) {
                    e.preventDefault();
                    return;
                }
                onClick();
            }}
            className={cn(
                "flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-line bg-surface px-5 text-sm font-extrabold text-ink transition-colors",
                "hover:border-brand hover:bg-brand-soft hover:text-brand-deep",
                "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none",
                loading && "pointer-events-none cursor-not-allowed opacity-60",
            )}
        >
            <img
                src={icons.google}
                alt=""
                aria-hidden="true"
                className="size-[18px] shrink-0 object-contain"
            />
            <span>{loading ? "Redirecting…" : "Continue with Google"}</span>
        </a>
    );
}

function Field({
    id,
    label,
    trailing,
    children,
}: {
    id: string;
    label: string;
    trailing?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
                <Label htmlFor={id} className="text-sm font-semibold text-ink">
                    {label}
                </Label>
                {trailing}
            </div>
            {children}
        </div>
    );
}

function StepBody({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                "animate-in duration-300 fade-in-0 slide-in-from-bottom-1 motion-reduce:animate-none",
                className,
            )}
        >
            {children}
        </div>
    );
}

/**
 * Shared authentication body used by the dialog and the bottom sheet.
 * The email step leads with a single field and the social option; once the
 * shopper continues with email, social sign-in is hidden and the password
 * field takes its place. `onSuccess` closes the owning wrapper.
 */
export function AuthenticationContent({
    onSuccess,
    className,
}: {
    onSuccess?: () => void;
    className?: string;
}) {
    const [mode, setMode] = useState<AuthMode>("login");
    const [step, setStep] = useState<LoginStep>("email");
    const [socialLoading, setSocialLoading] = useState(false);
    const passwordRef = useRef<HTMLInputElement>(null);

    const loginForm = useForm({
        email: "",
        password: "",
        remember: false,
        portal: "customer",
    });

    const registerForm = useForm({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
    });

    useEffect(() => {
        if (step === "password") {
            passwordRef.current?.focus();
        }
    }, [step]);

    const selectMode = (next: AuthMode) => {
        if (next === mode) {
            return;
        }

        setMode(next);
        setStep("email");
        loginForm.clearErrors();
        registerForm.clearErrors();
        loginForm.setData("password", "");
    };

    const continueWithEmail = (e: FormEvent) => {
        e.preventDefault();
        loginForm.clearErrors();
        loginForm.setData("email", loginForm.data.email.trim());
        setStep("password");
    };

    const submitLogin = (e: FormEvent) => {
        e.preventDefault();
        loginForm.post(loginStore().url, {
            preserveScroll: true,
            onSuccess: () => onSuccess?.(),
            onError: (errors) => {
                if (errors.email) {
                    setStep("email");
                }
            },
        });
    };

    const submitRegister = (e: FormEvent) => {
        e.preventDefault();
        registerForm.post(registerStore().url, {
            preserveScroll: true,
            onSuccess: () => onSuccess?.(),
            onFinish: () => {
                registerForm.reset("password");
                registerForm.reset("password_confirmation");
            },
        });
    };

    const processing =
        loginForm.processing || registerForm.processing || socialLoading;

    const isRegister = mode === "register";
    const isPasswordStep = !isRegister && step === "password";

    return (
        <>
            <PortalLoader loading={processing} />

            <div className={cn("w-full text-ink", className)}>
                <div className="flex items-center gap-2.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-ink text-surface shadow-sm">
                        <ShoppingBag
                            aria-hidden="true"
                            className="size-[18px]"
                            strokeWidth={2.1}
                        />
                    </span>
                    <span className="font-display text-sm font-extrabold tracking-[0.16em] text-ink uppercase">
                        Shop<span className="text-brand">Hub</span>
                    </span>
                </div>

                <div className="mt-6">
                    <h2 className="font-display text-2xl leading-[1.05] font-extrabold tracking-[-0.035em] text-balance text-ink sm:text-3xl">
                        {isRegister
                            ? "Create your account"
                            : isPasswordStep
                              ? "Enter your password"
                              : "Sign in to ShopHub"}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                        {isRegister
                            ? "Save your details and keep every order in one place."
                            : isPasswordStep
                              ? "Welcome back. Confirm your password to continue."
                              : "Your cart, orders, and saved addresses, ready when you are."}
                    </p>
                </div>

                {!isRegister && (
                    <StepBody className="mt-7">
                        <form
                            onSubmit={
                                isPasswordStep ? submitLogin : continueWithEmail
                            }
                            className="space-y-4"
                        >
                            <Field id="login-email" label="Email">
                                <Input
                                    id="login-email"
                                    type="email"
                                    value={loginForm.data.email}
                                    onChange={(e) =>
                                        loginForm.setData(
                                            "email",
                                            e.target.value,
                                        )
                                    }
                                    required
                                    autoComplete="email"
                                    inputMode="email"
                                    autoFocus
                                    placeholder="you@example.com"
                                    invalid={!!loginForm.errors.email}
                                />

                                <InputError message={loginForm.errors.email} />
                            </Field>

                            {isPasswordStep && (
                                <Field
                                    id="login-password"
                                    label="Password"
                                    trailing={
                                        <Link
                                            href={request()}
                                            className="rounded-sm text-xs font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline focus-visible:ring-2 focus-visible:ring-brand/25 focus-visible:outline-none"
                                        >
                                            Forgot password?
                                        </Link>
                                    }
                                >
                                    <PasswordInput
                                        id="login-password"
                                        ref={passwordRef}
                                        value={loginForm.data.password}
                                        onChange={(e) =>
                                            loginForm.setData(
                                                "password",
                                                e.target.value,
                                            )
                                        }
                                        required
                                        autoComplete="current-password"
                                        placeholder="Enter your password"
                                        invalid={!!loginForm.errors.password}
                                    />

                                    <InputError
                                        message={loginForm.errors.password}
                                    />
                                </Field>
                            )}

                            {isPasswordStep ? (
                                <>
                                    <label
                                        htmlFor="login-remember"
                                        className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-ink-muted"
                                    >
                                        <Checkbox
                                            id="login-remember"
                                            checked={loginForm.data.remember}
                                            onCheckedChange={(checked) =>
                                                loginForm.setData(
                                                    "remember",
                                                    !!checked,
                                                )
                                            }
                                            className="size-4 rounded-[5px] border-line bg-surface focus-visible:border-brand focus-visible:ring-brand/20 data-[state=checked]:border-brand data-[state=checked]:bg-brand data-[state=checked]:text-surface"
                                        />
                                        Keep me signed in
                                    </label>

                                    <Button
                                        type="submit"
                                        className="mt-4 flex min-h-12 w-full rounded-xl bg-brand px-6 text-sm font-extrabold text-surface focus-visible:ring-brand focus-visible:ring-offset-surface enabled:hover:bg-brand-deep disabled:cursor-not-allowed disabled:bg-brand-soft disabled:text-brand-deep disabled:opacity-80"
                                        disabled={loginForm.processing}
                                    >
                                        {loginForm.processing
                                            ? "Signing in…"
                                            : "Sign in"}
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button
                                        type="submit"
                                        className="mt-4 flex min-h-12 w-full rounded-xl bg-brand px-6 text-sm font-extrabold text-surface focus-visible:ring-brand focus-visible:ring-offset-surface enabled:hover:bg-brand-deep disabled:cursor-not-allowed disabled:bg-brand-soft disabled:text-brand-deep disabled:opacity-80"
                                    >
                                        Continue with email
                                    </Button>

                                    <div className="flex items-center gap-3 pt-2">
                                        <span
                                            aria-hidden="true"
                                            className="h-px flex-1 bg-line"
                                        />
                                        <span className="text-xs font-bold tracking-[0.18em] text-ink-muted uppercase">
                                            or
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="h-px flex-1 bg-line"
                                        />
                                    </div>

                                    <SocialButton
                                        loading={socialLoading}
                                        onClick={() => setSocialLoading(true)}
                                    />
                                </>
                            )}
                        </form>

                        <p className="mt-6 text-center text-sm text-ink-muted">
                            Don&apos;t have an account?{" "}
                            <button
                                type="button"
                                onClick={() => selectMode("register")}
                                className="rounded-sm font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline focus-visible:ring-2 focus-visible:ring-brand/25 focus-visible:outline-none"
                            >
                                Create account
                            </button>
                        </p>
                    </StepBody>
                )}

                {isRegister && (
                    <StepBody className="mt-7">
                        <form onSubmit={submitRegister} className="space-y-4">
                            <Field id="register-name" label="Full name">
                                <Input
                                    id="register-name"
                                    type="text"
                                    value={registerForm.data.name}
                                    onChange={(e) =>
                                        registerForm.setData(
                                            "name",
                                            e.target.value,
                                        )
                                    }
                                    required
                                    autoComplete="name"
                                    placeholder="Your name"
                                    invalid={!!registerForm.errors.name}
                                />

                                <InputError
                                    message={registerForm.errors.name}
                                />
                            </Field>

                            <Field id="register-email" label="Email">
                                <Input
                                    id="register-email"
                                    type="email"
                                    value={registerForm.data.email}
                                    onChange={(e) =>
                                        registerForm.setData(
                                            "email",
                                            e.target.value,
                                        )
                                    }
                                    required
                                    autoComplete="email"
                                    inputMode="email"
                                    placeholder="you@example.com"
                                    invalid={!!registerForm.errors.email}
                                />

                                <InputError
                                    message={registerForm.errors.email}
                                />
                            </Field>

                            <Field id="register-password" label="Password">
                                <PasswordInput
                                    id="register-password"
                                    value={registerForm.data.password}
                                    onChange={(e) =>
                                        registerForm.setData(
                                            "password",
                                            e.target.value,
                                        )
                                    }
                                    required
                                    autoComplete="new-password"
                                    placeholder="Create a password"
                                    invalid={!!registerForm.errors.password}
                                />

                                <InputError
                                    message={registerForm.errors.password}
                                />
                            </Field>

                            <Field
                                id="register-confirmation"
                                label="Confirm password"
                            >
                                <PasswordInput
                                    id="register-confirmation"
                                    value={
                                        registerForm.data.password_confirmation
                                    }
                                    onChange={(e) =>
                                        registerForm.setData(
                                            "password_confirmation",
                                            e.target.value,
                                        )
                                    }
                                    required
                                    autoComplete="new-password"
                                    placeholder="Repeat your password"
                                    invalid={
                                        !!registerForm.errors
                                            .password_confirmation
                                    }
                                />

                                <InputError
                                    message={
                                        registerForm.errors
                                            .password_confirmation
                                    }
                                />
                            </Field>

                            <Button
                                type="submit"
                                className="mt-4 flex min-h-12 w-full rounded-xl bg-brand px-6 text-sm font-extrabold text-surface focus-visible:ring-brand focus-visible:ring-offset-surface enabled:hover:bg-brand-deep disabled:cursor-not-allowed disabled:bg-brand-soft disabled:text-brand-deep disabled:opacity-80"
                                disabled={registerForm.processing}
                            >
                                {registerForm.processing
                                    ? "Creating account…"
                                    : "Create account"}
                            </Button>
                        </form>

                        <p className="mt-4 text-center text-xs leading-relaxed text-ink-muted">
                            By creating an account, you agree to our{" "}
                            <Link
                                href="/policies/terms"
                                className="font-semibold text-brand underline-offset-4 hover:text-brand-deep hover:underline"
                            >
                                Terms
                            </Link>{" "}
                            and{" "}
                            <Link
                                href="/policies/privacy"
                                className="font-semibold text-brand underline-offset-4 hover:text-brand-deep hover:underline"
                            >
                                Privacy policy
                            </Link>
                            .
                        </p>

                        <p className="mt-4 text-center text-sm text-ink-muted">
                            Already have an account?{" "}
                            <button
                                type="button"
                                onClick={() => selectMode("login")}
                                className="rounded-sm font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline focus-visible:ring-2 focus-visible:ring-brand/25 focus-visible:outline-none"
                            >
                                Sign in
                            </button>
                        </p>
                    </StepBody>
                )}
            </div>
        </>
    );
}
