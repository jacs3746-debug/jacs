import WishlistView from "./wishlist-view";
import { listings } from "../listings";

export default function WishlistPage() {
  // TODO: load the signed-in user's saved listings. For now: the first six, as a preview.
  return <WishlistView initial={listings.slice(0, 6)} />;
}
