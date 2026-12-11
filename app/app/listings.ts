export type Kind = "bouncers" | "cars" | "apartments";
export type City = "Abuja" | "Lagos";

export type Listing = {
  id: string;
  kind: Kind;
  title: string;
  city: City;
  detail: string; // short line under the price, e.g. "4 guards"
  price: number; // starting price in naira
  unit: string; // "night" | "day" | "trip" | "year"
  partner: string;
  rating: number; // 0 to 5
  uses: number; // times booked, drives "Most used"
  daysAgo: number; // drives "Top listed" (newest first)
  open: number; // slots or units still available
  image: string;
};

export const kindMeta: Record<Kind, { label: string; plural: string; blurb: string; href: string }> = {
  bouncers: { label: "Bouncer", plural: "Bouncers", blurb: "Vetted security for events, venues and personal protection.", href: "/app/bouncers" },
  cars: { label: "Car", plural: "Cars", blurb: "Cars with or without a driver, by the day or by the trip.", href: "/app/cars" },
  apartments: { label: "Apartment", plural: "Apartments", blurb: "Verified apartments to rent yearly, in Abuja and Lagos.", href: "/app/apartments" },
};

export const naira = (n: number) => "₦" + n.toLocaleString("en-NG");
export const priceLabel = (l: Listing) => `${naira(l.price)}/${l.unit}`;

export const listings: Listing[] = [
  // bouncers (10 listings mapped to /security/s1.jfif - s10.jfif)
  { id: "b1", kind: "bouncers", title: "Event door team", city: "Abuja", detail: "4 guards", price: 120000, unit: "night", partner: "Shield Group", rating: 4.9, uses: 214, daysAgo: 3, open: 6, image: "/security/s1.jfif" },
  { id: "b2", kind: "bouncers", title: "Personal protection", city: "Lagos", detail: "1 guard", price: 60000, unit: "day", partner: "Shield Group", rating: 4.7, uses: 168, daysAgo: 9, open: 3, image: "/security/s2.jfif" },
  { id: "b3", kind: "bouncers", title: "Club security crew", city: "Lagos", detail: "6 guards", price: 180000, unit: "night", partner: "Shield Group", rating: 4.5, uses: 131, daysAgo: 1, open: 2, image: "/security/s3.jfif" },
  { id: "b4", kind: "bouncers", title: "Wedding security", city: "Abuja", detail: "3 guards", price: 90000, unit: "day", partner: "Shield Group", rating: 4.8, uses: 189, daysAgo: 14, open: 4, image: "/security/s4.jfif" },
  { id: "b5", kind: "bouncers", title: "Concert crowd control", city: "Lagos", detail: "10 guards", price: 350000, unit: "night", partner: "Shield Group", rating: 4.4, uses: 52, daysAgo: 21, open: 1, image: "/security/s5.jfif" },
  { id: "b6", kind: "bouncers", title: "Office lobby guard", city: "Abuja", detail: "2 guards", price: 45000, unit: "day", partner: "Shield Group", rating: 4.6, uses: 97, daysAgo: 6, open: 5, image: "/security/s6.jfif" },
  { id: "b7", kind: "bouncers", title: "VIP close protection", city: "Abuja", detail: "2 guards", price: 150000, unit: "day", partner: "Aegis Tactical", rating: 4.9, uses: 142, daysAgo: 2, open: 4, image: "/security/s7.jfif" },
  { id: "b8", kind: "bouncers", title: "Private house party guard", city: "Lagos", detail: "3 guards", price: 85000, unit: "night", partner: "Vanguard Guard", rating: 4.6, uses: 115, daysAgo: 5, open: 6, image: "/security/s8.jfif" },
  { id: "b9", kind: "bouncers", title: "Corporate summit security", city: "Abuja", detail: "5 guards", price: 160000, unit: "day", partner: "Aegis Tactical", rating: 4.8, uses: 84, daysAgo: 11, open: 3, image: "/security/s9.jfif" },
  { id: "b10", kind: "bouncers", title: "Airport escort detail", city: "Lagos", detail: "2 guards", price: 75000, unit: "trip", partner: "Vanguard Guard", rating: 4.7, uses: 193, daysAgo: 4, open: 5, image: "/security/s10.jfif" },

  // cars (10 listings mapped to /cars/c1.jfif - c10.jfif)
  { id: "c1", kind: "cars", title: "Executive sedan with driver", city: "Lagos", detail: "4 seats", price: 85000, unit: "day", partner: "Arrow Fleet", rating: 4.8, uses: 302, daysAgo: 4, open: 9, image: "/cars/c1.jfif" },
  { id: "c2", kind: "cars", title: "SUV for a weekend", city: "Abuja", detail: "7 seats", price: 120000, unit: "day", partner: "Arrow Fleet", rating: 4.9, uses: 258, daysAgo: 2, open: 5, image: "/cars/c2.jfif" },
  { id: "c3", kind: "cars", title: "Airport pickup van", city: "Abuja", detail: "10 seats", price: 45000, unit: "trip", partner: "Arrow Fleet", rating: 4.6, uses: 341, daysAgo: 12, open: 8, image: "/cars/c3.jfif" },
  { id: "c4", kind: "cars", title: "Wedding convoy", city: "Lagos", detail: "3 cars", price: 300000, unit: "day", partner: "Arrow Fleet", rating: 4.7, uses: 74, daysAgo: 18, open: 2, image: "/cars/c4.jfif" },
  { id: "c5", kind: "cars", title: "Compact car, self drive", city: "Abuja", detail: "4 seats", price: 35000, unit: "day", partner: "Arrow Fleet", rating: 4.3, uses: 120, daysAgo: 7, open: 11, image: "/cars/c5.jfif" },
  { id: "c6", kind: "cars", title: "Armoured SUV", city: "Lagos", detail: "5 seats", price: 250000, unit: "day", partner: "Arrow Fleet", rating: 4.9, uses: 63, daysAgo: 5, open: 2, image: "/cars/c6.jfif" },
  { id: "c7", kind: "cars", title: "Luxury Benz G-Wagon", city: "Lagos", detail: "5 seats", price: 380000, unit: "day", partner: "Prime Autos", rating: 5.0, uses: 49, daysAgo: 1, open: 2, image: "/cars/c7.jfif" },
  { id: "c8", kind: "cars", title: "Toyota Hilux pickup", city: "Abuja", detail: "5 seats", price: 95000, unit: "day", partner: "Prime Autos", rating: 4.7, uses: 176, daysAgo: 8, open: 6, image: "/cars/c8.jfif" },
  { id: "c9", kind: "cars", title: "14-seater corporate bus", city: "Lagos", detail: "14 seats", price: 110000, unit: "day", partner: "Metro Transit", rating: 4.5, uses: 138, daysAgo: 15, open: 4, image: "/cars/c9.jfif" },
  { id: "c10", kind: "cars", title: "Executive Camry, self drive", city: "Abuja", detail: "4 seats", price: 50000, unit: "day", partner: "Metro Transit", rating: 4.6, uses: 215, daysAgo: 3, open: 7, image: "/cars/c10.jfif" },

  // apartments (10 listings mapped to /apartment/a1.jfif - a10.jfif)
  { id: "a1", kind: "apartments", title: "3-bed in Maitama", city: "Abuja", detail: "3 bed, 3 bath", price: 6500000, unit: "year", partner: "Crest Homes", rating: 4.8, uses: 41, daysAgo: 8, open: 4, image: "/apartment/a1.jfif" },
  { id: "a2", kind: "apartments", title: "Studio in Lekki", city: "Lagos", detail: "Studio", price: 3200000, unit: "year", partner: "Crest Homes", rating: 4.5, uses: 88, daysAgo: 1, open: 7, image: "/apartment/a2.jfif" },
  { id: "a3", kind: "apartments", title: "2-bed in Wuse 2", city: "Abuja", detail: "2 bed, 2 bath", price: 4800000, unit: "year", partner: "Crest Homes", rating: 4.6, uses: 66, daysAgo: 10, open: 5, image: "/apartment/a3.jfif" },
  { id: "a4", kind: "apartments", title: "4-bed terrace, Ikoyi", city: "Lagos", detail: "4 bed, 4 bath", price: 14000000, unit: "year", partner: "Crest Homes", rating: 4.9, uses: 23, daysAgo: 15, open: 1, image: "/apartment/a4.jfif" },
  { id: "a5", kind: "apartments", title: "1-bed in Jabi", city: "Abuja", detail: "1 bed, 1 bath", price: 2800000, unit: "year", partner: "Crest Homes", rating: 4.2, uses: 79, daysAgo: 3, open: 6, image: "/apartment/a5.jfif" },
  { id: "a6", kind: "apartments", title: "2-bed in Yaba", city: "Lagos", detail: "2 bed, 2 bath", price: 3900000, unit: "year", partner: "Crest Homes", rating: 4.4, uses: 52, daysAgo: 20, open: 3, image: "/apartment/a6.jfif" },
  { id: "a7", kind: "apartments", title: "4-bed duplex in Gwarinpa", city: "Abuja", detail: "4 bed, 4 bath", price: 5500000, unit: "year", partner: "Haven Realty", rating: 4.7, uses: 61, daysAgo: 2, open: 3, image: "/apartment/a7.jfif" },
  { id: "a8", kind: "apartments", title: "3-bed flat in Victoria Island", city: "Lagos", detail: "3 bed, 3 bath", price: 9500000, unit: "year", partner: "Haven Realty", rating: 4.9, uses: 37, daysAgo: 6, open: 2, image: "/apartment/a8.jfif" },
  { id: "a9", kind: "apartments", title: "2-bed serviced flat, Guzape", city: "Abuja", detail: "2 bed, 3 bath", price: 5200000, unit: "year", partner: "Urban Nest", rating: 4.8, uses: 48, daysAgo: 4, open: 4, image: "/apartment/a9.jfif" },
  { id: "a10", kind: "apartments", title: "1-bed mini flat, Ikeja GRA", city: "Lagos", detail: "1 bed, 1 bath", price: 3500000, unit: "year", partner: "Urban Nest", rating: 4.6, uses: 94, daysAgo: 7, open: 5, image: "/apartment/a10.jfif" },
];

export const byKind = (k: Kind) => listings.filter((l) => l.kind === k);
export const topListed = (xs: Listing[], n = 8) => [...xs].sort((a, b) => a.daysAgo - b.daysAgo).slice(0, n);
export const mostUsed = (xs: Listing[], n = 8) => [...xs].sort((a, b) => b.uses - a.uses).slice(0, n);
export const topRated = (xs: Listing[], n = 8) => [...xs].sort((a, b) => b.rating - a.rating).slice(0, n);