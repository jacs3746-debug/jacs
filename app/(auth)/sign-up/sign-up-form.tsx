"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { GoogleButton, OrDivider, SubmitButton, TextField, isEmail } from "../auth-ui";

type Role = "customer" | "driver";

const roles: { key: Role; label: string; blurb: string; cta: string; disabled?: boolean }[] = [
  { key: "customer", label: "Customer", blurb: "Book bouncers, cars and apartments.", cta: "Create account" },
  // Switch `disabled` off when driver onboarding is ready.
  { key: "driver", label: "Driver", blurb: "Drive verified fleet cars on your schedule.", cta: "Apply as driver", disabled: true },
];

type Errors = { name?: string; email?: string; phone?: string; password?: string; form?: string };

export default function SignUpForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const current = roles.find((r) => r.key === role)!;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Enter your full name.";
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    const digits = phone.replace(/\D/g, "").replace(/^0/, "");
    if (digits.length !== 10) next.phone = "Enter a valid Nigerian phone number.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      // TODO: call your real sign-up here. Send { role, name, email, phone: `+234${digits}`, password }.
      await new Promise((r) => setTimeout(r, 800));
      router.push("/app");
    } catch {
      setErrors({ form: "We could not create your account. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {/* who are you */}
      <div>
        <div
          role="radiogroup"
          aria-label="Account type"
          className="grid grid-cols-2 gap-1 rounded-[13px] bg-[#F1F6FD] p-1 shadow-[inset_0_1px_2px_rgba(13,18,27,0.08),inset_0_0_0_1px_rgba(13,18,27,0.05)]"
        >
          {roles.map((r) => {
            const on = r.key === role;
            return (
              <button
                key={r.key}
                type="button"
                role="radio"
                aria-checked={on}
                aria-disabled={r.disabled || undefined}
                disabled={r.disabled}
                onClick={() => setRole(r.key)}
                className={`relative inline-flex h-9 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-[9px] text-[15px] font-medium antialiased outline-none transition-[background-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6CF0] active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100 ${
                  on
                    ? "bg-[#0A6CF0] text-white bg-[image:linear-gradient(rgba(255,255,255,0.22),rgba(255,255,255,0)_60%,rgba(0,0,0,0.06))] shadow-[0_1px_3px_rgba(6,40,110,0.35),inset_0_1px_0_rgba(255,255,255,0.4),inset_0_0_0_1px_rgba(6,40,110,0.28)]"
                    : r.disabled
                      ? "text-[#0D121B]/35"
                      : "text-[#0D121B]/60 hover:text-[#0D121B]"
                }`}
              >
                {r.label}
                {r.disabled ? <span className="rounded-full bg-[#0D121B]/10 px-1.5 py-0.5 text-[10px] font-semibold leading-none">Soon</span> : null}
              </button>
            );
          })}
        </div>
        <p className="mt-2 px-1 text-[13px] text-[#0D121B]/55" aria-live="polite">
          {current.blurb}
        </p>
      </div>

      <TextField id="name" label="Full name" autoComplete="name" placeholder="Amaka Okafor" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
      <TextField id="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
      <TextField
        id="phone"
        label="Phone number"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        prefix="+234"
        placeholder="803 000 0000"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        error={errors.phone}
      />
      <TextField
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
      />

      {errors.form ? (
        <p role="alert" className="text-[13px] text-[#D92D20]">
          {errors.form}
        </p>
      ) : null}

      <SubmitButton loading={loading}>{current.cta}</SubmitButton>
      <p className="text-center text-xs leading-relaxed text-[#0D121B]/55">
        By continuing you agree to our{" "}
        <Link href="#" className="font-medium text-[#0D121B] hover:underline">Terms</Link> and{" "}
        <Link href="#" className="font-medium text-[#0D121B] hover:underline">Privacy Policy</Link>.
      </p>

      <OrDivider />
      <GoogleButton label="Sign up with Google" />
    </form>
  );
}