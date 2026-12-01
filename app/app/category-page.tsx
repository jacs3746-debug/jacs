import { Suspense } from "react";
import Rail from "./rail";
import Explorer from "./explorer";
import { byKind, kindMeta, mostUsed, topListed, topRated, type Kind } from "./listings";

/** One template for Bouncers, Cars and Apartments. */
export default function CategoryPage({ kind }: { kind: Kind }) {
  const items = byKind(kind);
  const meta = kindMeta[kind];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-bold tracking-[-0.05em]">
          {meta.plural}
          <span className="text-[#0A6CF0]">.</span>
        </h1>
        <p className="mt-1 text-sm text-[#0D121B]/60">{meta.blurb}</p>
      </header>

      <Rail title="Top listed" hint="Newest first" items={topListed(items)} />
      <Rail title="Most used" hint="Booked the most" items={mostUsed(items)} />
      <Rail title="Top rated" hint="Highest rated" items={topRated(items)} />

      <Suspense fallback={null}>
        <Explorer items={items} kind={kind} title={`All ${meta.plural.toLowerCase()}`} />
      </Suspense>
    </div>
  );
}