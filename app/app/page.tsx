import BrowseRails from "./browse-rails";
import { listings } from "./listings";

export default function AppHome() {
  return (
    <div className="pt-2 lg:pt-4">
      <BrowseRails items={listings} />
    </div>
  );
}