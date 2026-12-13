import Rail from "./rail";
import { kindMeta, mostUsed, topRated, type City, type Kind, type Listing } from "./listings";

const CITIES: City[] = ["Abuja", "Lagos"];
const LIMIT = 12;

const popular = (items: Listing[]) => [...items].sort((a, b) => b.uses - a.uses).slice(0, LIMIT);

/**
 * Airbnb-style rails, nothing else. No search box, no filters, no grid.
 * (Search lives in the header, which is mounted once in layout.tsx.)
 *
 * With `kind`   -> "Bouncers in Abuja", "Bouncers in Lagos", then Most used and Top rated.
 * Without kind  -> "Popular in Abuja", "Popular in Lagos", then one rail per service.
 *
 * Rails with no items render nothing, so an empty city simply disappears.
 */
export default function BrowseRails({ items, kind }: { items: Listing[]; kind?: Kind }) {
  const pool = kind ? items.filter((l) => l.kind === kind) : items;
  const inCity = (c: City) => pool.filter((l) => l.city === c);

  return (
    <div className="space-y-6 lg:space-y-10">
      {CITIES.map((c) => (
        <Rail
          key={c}
          title={kind ? `${kindMeta[kind].plural} in ${c}` : `Popular in ${c}`}
          items={popular(inCity(c))}
        />
      ))}

      <Rail title="Most used" items={mostUsed(pool, LIMIT)} />
      <Rail title="Top rated" items={topRated(pool, LIMIT)} />

      {!kind &&
        (Object.keys(kindMeta) as Kind[]).map((k) => (
          <Rail
            key={k}
            title={kindMeta[k].plural}
            href={kindMeta[k].href}
            items={popular(pool.filter((l) => l.kind === k))}
          />
        ))}
    </div>
  );
}