"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Button } from "@/app/components/button"; // <- change this path to wherever your Button.tsx lives

/**
 * Same construction as the Button: faint top-to-bottom gradient, inset hairline ring,
 * tight drop shadow, 0.2s eased transition. 40px tall, so it sits shorter than the lg button.
 */
const input =
  "h-10 w-full rounded-[10px] bg-white px-3.5 text-[15px] text-[#0D121B] outline-none antialiased " +
  "bg-[image:linear-gradient(rgba(13,18,27,0.03),rgba(13,18,27,0)_45%,rgba(255,255,255,0.6))] " +
  "shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_1px_2px_rgba(13,18,27,0.06),inset_0_0_0_1px_rgba(13,18,27,0.14)] " +
  "transition-[background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] " +
  "placeholder:text-[#0D121B]/40 hover:shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_1px_2px_rgba(13,18,27,0.06),inset_0_0_0_1px_rgba(13,18,27,0.24)] " +
  "focus:shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_0_0_1.5px_#0A6CF0,0_0_0_3px_rgba(10,108,240,0.16)] " +
  "aria-[invalid=true]:shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_0_0_1.5px_#D92D20,0_0_0_3px_rgba(217,45,32,0.14)]";

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  error?: string;
  /** Small link or text on the right of the label, e.g. "Forgot?" */
  aside?: ReactNode;
  /** Text sitting inside the left of the input, e.g. "+234" */
  prefix?: string;
};

export function TextField({ id, label, error, aside, prefix, type = "text", className = "", ...rest }: FieldProps) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-[13px] font-semibold">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        {prefix ? (
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[15px] font-medium text-[#0D121B]/60">{prefix}</span>
        ) : null}
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${input} ${prefix ? "pl-[3.75rem]" : ""} ${isPassword ? "pr-11" : ""} ${className}`}
          {...rest}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-1 grid w-9 place-items-center rounded-lg text-[#0D121B]/50 outline-none hover:text-[#0D121B] focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
          >
            {show ? <EyeOff className="size-[18px]" aria-hidden="true" /> : <Eye className="size-[18px]" aria-hidden="true" />}
          </button>
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] text-[#D92D20]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SubmitButton({ loading, children }: { loading?: boolean; children: ReactNode }) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={loading}
      leftIcon={loading ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : undefined}
      className="w-full"
    >
      {children}
    </Button>
  );
}

export function GoogleButton({ label }: { label: string }) {
  return (
    <Button
      variant="outline"
      size="lg"
      className="w-full"
      leftIcon={
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.09A12 12 0 0 0 12 24z" />
          <path fill="#FBBC05" d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29V6.62H1.28a12 12 0 0 0 0 10.76l4.01-3.09z" />
          <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.94 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4.01 3.09C6.23 6.86 8.88 4.75 12 4.75z" />
        </svg>
      }
    >
      {label}
    </Button>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-xs font-medium text-[#0D121B]/45" aria-hidden="true">
      <span className="h-px flex-1 bg-[#0D121B]/10" />
      or
      <span className="h-px flex-1 bg-[#0D121B]/10" />
    </div>
  );
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());