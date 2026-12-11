import type { Listing } from "../listings";

export type BookingStatus = "upcoming" | "completed" | "cancelled";

export type Booking = {
  id: string;
  ref: string;
  listing: Listing;
  status: BookingStatus;
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD (same day for a single trip)
  qty: number;
  unit: string; // "night", "day", "trip"
  total: number;
};

/* PLACEHOLDER DATA. Swap this for your real bookings (database / API) later. The page only needs a Booking[]. */
export function sampleBookings(listings: Listing[]): Booking[] {
  const pick = (i: number) => listings[i % Math.max(listings.length, 1)];
  const rows: Omit<Booking, "listing" | "total">[] = [
    { id: "b1", ref: "BK-20481", status: "upcoming", start: "2026-12-20", end: "2026-12-23", qty: 3, unit: "night" },
    { id: "b2", ref: "BK-20477", status: "upcoming", start: "2026-12-14", end: "2026-12-15", qty: 2, unit: "day" },
    { id: "b3", ref: "BK-20213", status: "completed", start: "2026-11-02", end: "2026-11-02", qty: 1, unit: "trip" },
    { id: "b4", ref: "BK-19980", status: "completed", start: "2026-10-08", end: "2026-10-10", qty: 2, unit: "night" },
    { id: "b5", ref: "BK-19842", status: "cancelled", start: "2026-09-18", end: "2026-09-19", qty: 1, unit: "day" },
  ];
  return listings.length
    ? rows.map((r, i) => {
        const listing = pick(i * 3);
        return { ...r, listing, total: listing.price * r.qty };
      })
    : [];
}
