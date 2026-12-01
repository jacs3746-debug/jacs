"use client";

import { useRouter } from "next/navigation";
import { type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/app/components/button"; // <- same path you use in the auth pages

type Field = { id: string; label: string; type: "date" | "time" | "select"; options?: string[]; half?: boolean };

const fields: Record<string, Field[]> = {
  bouncers: [
    { id: "date", label: "Date", type: "date" },
    { id: "start", label: "Start time", type: "time", half: true },
    { id: "hours", label: "Duration", type: "select", options: ["2 hours", "4 hours", "6 hours", "8 hours", "12 hours"], half: true },
    { id: "guards", label: "Number of guards", type: "select", options: ["1", "2", "3", "4", "5", "6 or more"] },
  ],
  cars: [
    { id: "pickup", label: "Pick-up date", type: "date", half: true },
    { id: "return", label: "Return date", type: "date", half: true },
    { id: "time", label: "Pick-up time", type: "time" },
  ],
  apartments: [
    { id: "in", label: "Check-in", type: "date", half: true },
    { id: "out", label: "Check-out", type: "date", half: true },
    { id: "guests", label: "Guests", type: "select", options: ["1 guest", "2 guests", "3 guests", "4 guests", "5 guests", "6 or more"] },
  ],
};

/** Same construction as the Button and the auth inputs, 40px tall. */
const input =
  "h-10 w-full rounded-[10px] bg-white px-3 text-[15px] text-[#0D121B] outline-none antialiased " +
  "bg-[image:linear-gradient(rgba(13,18,27,0.03),rgba(13,18,27,0)_45%,rgba(255,255,255,0.6))] " +
  "shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_1px_2px_rgba(13,18,27,0.06),inset_0_0_0_1px_rgba(13,18,27,0.14)] " +
  "transition-[background-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] " +
  "hover:shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_1px_2px_rgba(13,18,27,0.06),inset_0_0_0_1px_rgba(13,18,27,0.24)] " +
  "focus:shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_0_0_1.5px_#0A6CF0,0_0_0_3px_rgba(10,108,240,0.16)]";

export default function BookingCard({ kind, price, rating }: { kind: string; price: string; rating: number }) {
  const router = useRouter();
  const list = fields[kind] ?? [];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // TODO: create the booking, then go to checkout. For now this just opens Bookings.
    router.push("/app/bookings");
  };

  return (
    <form onSubmit={submit} className="rounded-3xl bg-white p-5">
      <p className="text-2xl font-bold tracking-[-0.03em]">{price}</p>
      <p className="mt-0.5 text-sm text-[#0D121B]/60">★ {rating.toFixed(1)}</p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {list.map((f) => (
          <div key={f.id} className={f.half ? "" : "col-span-2"}>
            <label htmlFor={`bk-${f.id}`} className="mb-1.5 block text-[13px] font-semibold">
              {f.label}
            </label>
            {f.type === "select" ? (
              <select id={`bk-${f.id}`} name={f.id} className={input}>
                {f.options!.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input id={`bk-${f.id}`} name={f.id} type={f.type} className={input} />
            )}
          </div>
        ))}
      </div>

      <Button type="submit" size="lg" className="mt-5 w-full">
        Book now
      </Button>

      <p className="mt-4 flex items-start gap-2 text-[13px] leading-snug text-[#0D121B]/55">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#0A6CF0]" aria-hidden="true" />
        Payment is held securely and released when the service is confirmed.
      </p>
    </form>
  );
}
