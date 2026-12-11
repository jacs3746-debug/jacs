"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/app/components/button"; // adjust to wherever your Button lives

export type Profile = {
  name: string;
  email: string;
  phone: string;
  city: string;
  memberSince: string;
};

const card = "rounded-[20px] bg-white p-5 ring-1 ring-[#0D121B]/10 sm:p-6";
const input =
  "block w-full rounded-[14px] bg-[#F1F6FD] px-3.5 py-3 text-[14px] text-[#0D121B] outline-none placeholder:text-[#0D121B]/45 focus-visible:ring-2 focus-visible:ring-[#0A6CF0]";

const initials = (s: string) =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-[#0D121B]/75">{label}</span>
      {children}
    </label>
  );
}

function Switch({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-[13px] text-[#0D121B]/55">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative h-6 w-11 shrink-0 rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0A6CF0] focus-visible:ring-offset-2 ${on ? "bg-[#0A6CF0]" : "bg-[#0D121B]/20"}`}
      >
        <span className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${on ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}

export default function ProfileView({ initial }: { initial: Profile }) {
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [justSaved, setJustSaved] = useState(false);
  const [prefs, setPrefs] = useState({ bookings: true, messages: true, offers: false });

  const dirty = (Object.keys(form) as (keyof Profile)[]).some((k) => form[k] !== saved[k]);
  const set = (k: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [k]: e.target.value });
    setJustSaved(false);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: send `form` to your API
    setSaved(form);
    setJustSaved(true);
  };

  return (
    <div className="pt-1 lg:pt-4">
      <header className="flex flex-col gap-6 pb-6 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <div className="min-w-0 max-w-[40rem]">
          <h1 className="text-balance text-[30px] font-bold leading-[1.05] tracking-[-0.05em] lg:text-4xl lg:leading-[1.02] xl:text-[3rem]">
            Your profile<span className="text-[#0A6CF0]">.</span>
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-snug text-[#0D121B]/60 lg:mt-4 lg:text-base xl:text-lg">
            Your details, notifications and security, all in one place.
          </p>
        </div>

        <div className="w-full shrink-0 rounded-[20px] bg-[#0D121B] p-4 ring-1 ring-white/10 lg:mr-4 lg:w-[22rem] xl:mr-8">
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#C8F54A] text-base font-bold text-[#0D121B]" aria-hidden="true">
              {initials(saved.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold tracking-[-0.02em] text-white">{saved.name}</p>
              <p className="truncate text-[13px] text-white/60">{saved.email}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-[13px] text-white/60">Member since {saved.memberSince}</p>
            <Button href="/bookings" size="sm">
              My bookings
            </Button>
          </div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={save} className={card} aria-label="Personal information">
          <h2 className="text-base font-semibold tracking-[-0.02em]">Personal information</h2>
          <p className="mt-0.5 text-[13px] text-[#0D121B]/55">Partners see your name and phone number once you book.</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Full name">
                <input value={form.name} onChange={set("name")} autoComplete="name" className={input} />
              </Field>
            </div>
            <Field label="Email">
              <input type="email" value={form.email} onChange={set("email")} autoComplete="email" className={input} />
            </Field>
            <Field label="Phone">
              <input type="tel" inputMode="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" className={input} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="City">
                <input value={form.city} onChange={set("city")} autoComplete="address-level2" className={input} />
              </Field>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <Button type="submit" disabled={!dirty || !form.name.trim() || !form.email.trim()}>
              Save changes
            </Button>
            {dirty ? (
              <Button variant="outline" onClick={() => setForm(saved)}>
                Discard
              </Button>
            ) : justSaved ? (
              <span className="flex items-center gap-1.5 text-[13px] font-medium text-[#1A7F37]" role="status">
                <Check className="size-4" aria-hidden="true" /> Saved
              </span>
            ) : null}
          </div>
        </form>

        <div className="space-y-4">
          <section className={card} aria-label="Notifications">
            <h2 className="text-base font-semibold tracking-[-0.02em]">Notifications</h2>
            <div className="mt-2 divide-y divide-[#0D121B]/8">
              <Switch on={prefs.bookings} onChange={(v) => setPrefs({ ...prefs, bookings: v })} label="Booking updates" hint="Confirmations, changes and reminders." />
              <Switch on={prefs.messages} onChange={(v) => setPrefs({ ...prefs, messages: v })} label="Messages" hint="When a partner replies to you." />
              <Switch on={prefs.offers} onChange={(v) => setPrefs({ ...prefs, offers: v })} label="Offers and news" hint="Deals from partners near you." />
            </div>
          </section>

          <section className={card} aria-label="Security">
            <h2 className="text-base font-semibold tracking-[-0.02em]">Security</h2>
            <p className="mt-0.5 text-[13px] text-[#0D121B]/55">Keep your account safe.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {/* TODO: wire to your auth */}
              <Button variant="outline">Change password</Button>
              <Button variant="dark">Sign out</Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
