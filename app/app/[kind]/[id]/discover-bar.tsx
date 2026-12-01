"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Search } from "lucide-react";
import { kindMeta, type Kind } from "../../listings";

const cities = ["Abuja", "Lagos"];

function Field({ label, grow, children }: { label: string; grow?: boolean; children: ReactNode }) {
  return (
    <label
      className={`block cursor-text rounded-2xl px-5 py-2.5 text-left transition-colors focus-within:bg-[#F1F6FD] hover:bg-[#F1F6FD] sm:rounded-full ${
        grow ? "sm:flex-[1.5]" : "sm:flex-1"
      }`}
    >
      <span className="block text-xs font-semibold text-[#0D121B]">{label}</span>
      {children}
    </label>
  );
}

const control = "mt-0.5 w-full bg-transparent text-[15px] text-[#0D121B] outline-none placeholder:text-[#0D121B]/45";

/** Airbnb-style search pill. Sends the person to the right page with the filters in the URL. */
export default function DiscoverBar({ id, onDone }: { id?: string; onDone?: () => void }) {
  const router = useRouter();
  const [service, setService] = useState<"" | Kind>("");
  const [city, setCity] = useState("");
  const [q, setQ] = useState("");

  const go = (e: FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (city) p.set("city", city);
    const qs = p.toString();
    const base = service ? kindMeta[service].href : "/app";
    router.push(`${base}${qs ? `?${qs}` : ""}#explore`);
    onDone?.();
  };

  const divider = <span aria-hidden="true" className="my-2.5 hidden w-px bg-[#0D121B]/10 sm:block" />;

  return (
    <form
      id={id}
      onSubmit={go}
      className="mx-auto flex w-full max-w-3xl flex-col gap-1 rounded-[28px] bg-white p-2 sm:flex-row sm:items-stretch sm:gap-0 sm:rounded-full"
    >
      <Field label="Service">
        <select value={service} onChange={(e) => setService(e.target.value as "" | Kind)} className={`${control} font-medium`}>
          <option value="">Any service</option>
          {(Object.keys(kindMeta) as Kind[]).map((k) => (
            <option key={k} value={k}>
              {kindMeta[k].plural}
            </option>
          ))}
        </select>
      </Field>
      {divider}
      <Field label="City">
        <select value={city} onChange={(e) => setCity(e.target.value)} className={`${control} font-medium`}>
          <option value="">Anywhere</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>
      {divider}
      <Field label="Search" grow>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or partner" className={control} />
      </Field>
      <button
        type="submit"
        className="flex h-12 items-center justify-center gap-2 self-center rounded-full bg-[#C8F54A] px-6 text-[15px] font-semibold text-[#0D121B] outline-none transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-[#0A6CF0] max-sm:w-full sm:ml-1 sm:size-12 sm:p-0"
      >
        <Search className="size-5" strokeWidth={2.2} aria-hidden="true" />
        <span className="sm:sr-only">Search</span>
      </button>
    </form>
  );
}
