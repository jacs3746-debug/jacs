import Link from "next/link";
import SignUpForm from "./sign-up-form";

export const metadata = { title: "Create account · JACS" };

export default function SignUpPage() {
  return (
    <>
      <header className="mb-7">
        <h1 className="text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
          Create your account<span className="text-[#0A6CF0]">.</span>
        </h1>
        <p className="mt-2 text-[15px] text-[#0D121B]/60">Join JACS in under a minute.</p>
      </header>

      <SignUpForm />

      <p className="mt-8 text-center text-sm text-[#0D121B]/60">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-[#0A6CF0] hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}