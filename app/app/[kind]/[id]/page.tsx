import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, ShieldCheck, Wallet } from "lucide-react";
import { byKind, kindMeta, listings, priceLabel, type Kind } from "@/lib/listings";
import Rail from "../../rail";
import BookingCard from "./booking-card";

type Params = { kind: string; id: string };

/** What "protected" means for each service, matching the trust section on the landing page. */
const protection: Record<Kind, string> = {
  bouncers: "Vetted personnel",
  cars: "Insured vehicle",
  apartments: "Insured stay",
};

export function generateStaticParams() {
  return listings.map((item) => ({
    kind: item.kind,
    id: String(item.id),
  }));
}

export default async function ServicePage({ params }: { params: Promise<Params> | Params }) {
  const { kind, id } = await params;
  const meta = kindMeta[kind as Kind];
  if (!meta) notFound();

  const item = listings.find((l) => l.kind === kind && String(l.id) === id);
  if (!item) notFound();

  const more = byKind(kind as Kind)
    .filter((l) => String(l.id) !== id)
    .slice(0, 10);

  const why = [
    { icon: BadgeCheck, title: `Verified by ${item.partner}`, text: "Every listing comes from a partner agency we have checked." },
    { icon: ShieldCheck, title: protection[kind as Kind], text: "Covered by JACS, so you can book without second thoughts." },
    { icon: Wallet, title: "Secure payment", text: "Your payment is held and released when the service is confirmed." },
  ];

  return (
    <div className="space-y-10">
      <Link
        href={meta.href}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#0D121B]/70 outline-none hover:text-[#0D121B] focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {meta.plural}
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="space-y-8">
          {/* photo */}
          <div role="img" aria-label={item.title} className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[#DCEBFF] sm:aspect-[16/10]">
            {/* <Image src={item.image} alt="" fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" /> */}
            <span className="absolute left-3 top-3 rounded-full bg-[#C8F54A] px-3 py-1 text-xs font-semibold text-[#0D121B]">{meta.label}</span>
            <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#0D121B]">{item.city}</span>
          </div>

          {/* title + meta */}
          <header>
            <h1 className="text-3xl font-bold leading-tight tracking-[-0.04em] sm:text-4xl">{item.title}</h1>
            <p className="mt-2 text-[15px] text-[#0D121B]/60">
              {meta.label} in {item.city} · ★ {item.rating.toFixed(1)} · {item.uses} bookings
            </p>
          </header>

          <hr className="border-0 border-t border-[#0D121B]/10" />

          {/* why book here */}
          <section aria-label="Why book on JACS">
            <ul className="space-y-6">
              {why.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <Icon className="mt-0.5 size-7 shrink-0 text-[#0A6CF0]" strokeWidth={1.7} aria-hidden="true" />
                  <div>
                    <h2 className="text-base font-semibold">{title}</h2>
                    <p className="mt-0.5 text-sm text-[#0D121B]/60">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <hr className="border-0 border-t border-[#0D121B]/10" />

          <section aria-label="About">
            <h2 className="text-lg font-bold tracking-[-0.03em]">About this {meta.label.toLowerCase()}</h2>
            <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-[#0D121B]/70">{meta.blurb}</p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-6">
          <BookingCard kind={kind} price={priceLabel(item)} rating={item.rating} />
        </aside>
      </div>

      <Rail title={`More ${meta.plural.toLowerCase()}`} items={more} />
    </div>
  );
}