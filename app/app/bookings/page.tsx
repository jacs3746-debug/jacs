import BookingsView from "./bookings-view";
import { sampleBookings } from "./bookings-data";
import { listings } from "../listings";

export default function BookingsPage() {
  // TODO: replace sampleBookings with the signed-in user's real bookings
  return <BookingsView initial={sampleBookings(listings)} />;
}
