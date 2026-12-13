import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/**
 * One empty state for every page (bookings, messages, wishlist...).
 * A little stack of tiles behind a white icon tile, a title, one line of help, and the buttons you pass in.
 * White with a thin outline, so it reads on both the white and the light-blue backgrounds.
 */
export default function EmptyState({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: any;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-[20px] bg-white px-6 py-14 text-center ring-1 ring-[#0D121B]/10 sm:py-16">
      <div className="relative mx-auto size-20" aria-hidden="true">
        
        <span className="absolute inset-0 grid place-items-center rounded-[18px] ">
          <Icon className="size-full text-[#0A6CF0]" strokeWidth={1.8} />
        </span>
      </div>
      <h2 className="mt-6 text-lg font-medium tracking-[-0.02em]">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-[#0D121B]/60">{text}</p>
      {children ? <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </div>
  );
}
