import Link from "next/link";
import SignInForm from "./sign-in-form";

export const metadata = { title: "Sign in · JACS" };

export default function SignInPage() {
  return (
    <>
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
          Welcome back<span className="text-[#0A6CF0]">.</span>
        </h1>
        <p className="mt-2 text-[15px] text-[#0D121B]/60">Sign in to book security, rides and stays.</p>
      </header>

      <SignInForm />

      <p className="mt-8 text-center text-sm text-[#0D121B]/60">
        New to JACS?{" "}
        <Link href="/sign-up" className="font-semibold text-[#0A6CF0] hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
