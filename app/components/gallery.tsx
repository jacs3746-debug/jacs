import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import GallerySlider, { type GalleryImage } from "./gallery-slider";

/**
 * Reads every photo in  public/gallery  and feeds the slider.
 * To add work photos: drop the image files into  public/gallery .
 * They show in file-name order (name them 01-..., 02-... to control the order).
 *
 * OPTIONAL captions: add  public/gallery/captions.json  like this
 *   {
 *     "01-wedding.jpg": { "title": "Wedding security", "tag": "Bouncers" },
 *     "02-airport.jpg": { "title": "Airport pickup", "tag": "Cars", "alt": "Black sedan at the airport" }
 *   }
 * Photos without an entry are shown without a caption. Nothing else to edit.
 *
 * If the folder is empty the section is left out of the live site, so no
 * placeholder photos ever show up. (In development you see a reminder.)
 *
 * Server component: it reads the folder when the page is built.
 */

const FOLDER = "kokopee";

type Caption = { title?: string; tag?: string; alt?: string };

export default async function Gallery() {
  const dir = path.join(process.cwd(), "public", FOLDER);

  let files: string[] = [];
  try {
    files = (await readdir(dir))
      .filter((f) => /\.(png|jpe?g|webp|avif|gif)$/i.test(f))
      .sort((x, y) => x.localeCompare(y, undefined, { numeric: true }));
  } catch {
    // no folder yet
  }

  if (files.length === 0) {
    if (process.env.NODE_ENV === "development") {
      return (
        <div className="mx-auto max-w-6xl px-5 pt-20">
          <p className="rounded-2xl border border-dashed border-white/25 p-8 text-center text-sm text-white/60">
            Gallery: add photos to <code className="text-white">public/{FOLDER}</code> and this
            section appears. (It is hidden on the live site while the folder is empty.)
          </p>
        </div>
      );
    }
    return null;
  }

  let captions: Record<string, Caption> = {};
  try {
    captions = JSON.parse(await readFile(path.join(dir, "captions.json"), "utf8"));
  } catch {
    // captions are optional
  }

  const images: GalleryImage[] = files.map((f, i) => {
    const c = captions[f] ?? {};
    return {
      src: `/${FOLDER}/${f}`,
      alt: c.alt ?? c.title ?? `JACS work photo ${i + 1}`,
      title: c.title,
      tag: c.tag,
    };
  });

  return <GallerySlider images={images} />;
}