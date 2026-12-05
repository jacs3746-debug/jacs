import { Suspense } from "react";
import Rail from "./rail";
import Explorer from "./explorer";
import HomeHeader from "./home-header";
import { listings, mostUsed, topListed, topRated } from "./listings";

export default function AppHome() {
  return (
    <div>
      {/* sticky header pieces must be direct children of this wrapper */}
      <HomeHeader />

      <div className="space-y-12 pt-2 lg:pt-4">
        <Rail title="Services around you" hint="Newest first" items={topListed(listings, 10)} />
        <Rail title="Most used" hint="Booked the most" items={mostUsed(listings, 10)} />
        <Rail title="Top rated" hint="Highest rated" items={topRated(listings, 10)} />

        <Suspense fallback={null}>
          <Explorer items={listings} />
        </Suspense>
      </div>
    </div>
  );
}
