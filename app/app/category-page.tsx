import BrowseRails from "./browse-rails";
import { byKind, type Kind } from "./listings";

/** One template for Bouncers, Cars and Apartments. The headline and search live in home-header (layout.tsx). */
export default function CategoryPage({ kind }: { kind: Kind }) {
  return (
    <div className="pt-2 lg:pt-4">
      <BrowseRails items={byKind(kind)} kind={kind} />
    </div>
  );
}