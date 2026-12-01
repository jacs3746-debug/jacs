"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { GoogleButton, OrDivider, SubmitButton, TextField, isEmail } from "../auth-ui";

export default function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      // TODO: call your real sign-in here (Supabase, NextAuth, your API...).
      await new Promise((r) => setTimeout(r, 700));
      router.push("/app");
    } catch {
      setErrors({ form: "We could not sign you in. Check your details and try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <TextField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <TextField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="Your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.password}
        aside={
          <Link href="/forgot-password" className="text-[13px] font-medium text-[#0A6CF0] hover:underline">
            Forgot?
          </Link>
        }
      />

      {errors.form ? (
        <p role="alert" className="text-[13px] text-[#D92D20]">
          {errors.form}
        </p>
      ) : null}

      <SubmitButton loading={loading}>Sign in</SubmitButton>
      <OrDivider />
      <GoogleButton label="Continue with Google" />
    </form>
  );
}
