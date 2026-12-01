import Image from "next/image";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";

/** Thick white cut-out edge, same sticker style as the landing page. */
const sticker =
  "[filter:drop-shadow(3px_0_0_#fff)_drop-shadow(-3px_0_0_#fff)_drop-shadow(0_3px_0_#fff)_drop-shadow(0_-3px_0_#fff)]";

function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex w-fit items-center gap-1.5 outline-none focus-visible:ring-2 focus-visible:ring-[#0A6CF0]  
    
    
    
    " aria-label="JACS home">
      <span className="grid bg-[#C8F54A] text-[#0D121B] bg-[image:linear-gradient(rgba(255,255,255,0.28),rgba(255,255,255,0)_60%,rgba(0,0,0,0.04))] shadow-[0_1px_3px_rgba(13,18,27,0.25),inset_0_1px_0_rgba(255,255,255,0.55),inset_0_0_0_1px_rgba(13,18,27,0.12)]  size-8 place-items-center rounded-lg bg-[#C8F54A] text-lg font-extrabold text-[#0D121B]">J</span>
      <span className={`text-2xl font-bold tracking-[-0.05em] ${dark ? "text-[#0D121B]" : "text-white"}`}>Jacs</span>
    </Link>
  );
}

/** Shared frame for sign in and sign up: brand panel on the left, form on the right. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-white text-[#0D121B] lg:grid lg:grid-cols-[minmax(0,46fr)_minmax(0,54fr)]">
      {/* brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[linear-gradient(160deg,#0A6CF0_0%,#3C95F5_55%,#8CCBFF_130%)] p-10 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh xl:p-14">
        <Logo />

        <div className="max-w-md">
          <h2 className="text-4xl font-bold leading-[1.05] tracking-[-0.05em] xl:text-5xl">
            One team for your next home, ride and <span className="text-[#C8F54A]">protection.</span>
          </h2>
          <p className="mt-5 flex items-center gap-2 text-sm text-white/85">
            <BadgeCheck className="size-5 shrink-0 text-[#C8F54A]" aria-hidden="true" />
            Powered by verified partner agencies across Nigeria
          </p>
        </div>

        <div className="relative">
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" aria-hidden="true" />
          <div className="flex items-end justify-center gap-2 px-2">
            <Image src="/bouncer.png" alt="" width={300} height={300} priority className={`-mr-3 h-auto w-[18%] ${sticker}`} />
            <Image src="/house2.png" alt="" width={600} height={600} priority className={`z-10 h-auto w-[36%] ${sticker}`} />
            <Image src="/car5.png" alt="" width={600} height={600} priority className={`-ml-3 h-auto w-[34%] ${sticker}`} />
          </div>
        </div>
      </aside>

      {/* form side */}
      <main className="flex min-h-dvh flex-col px-5 py-6 sm:px-10 lg:min-h-0">
        <div className="lg:hidden">
          <Logo dark />
        </div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">{children}</div>
        <p className="text-center text-xs text-[#0D121B]/50">
          <Link href="#" className="hover:text-[#0D121B]">Terms</Link>
          <span className="mx-2" aria-hidden="true">·</span>
          <Link href="#" className="hover:text-[#0D121B]">Privacy</Link>
        </p>
      </main>
    </div>
  );
}
