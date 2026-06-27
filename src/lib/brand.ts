import { readFileSync } from "fs";
import { join } from "path";

let cached: string | null | undefined;

/**
 * Company logo as a base64 data URI, for embedding in generated PDF documents
 * (@react-pdf/renderer accepts a data URI as an Image src). Read from disk once
 * and cached for the lifetime of the server process. Returns null if missing.
 */
export function getLogoDataUri(): string | null {
  if (cached !== undefined) return cached;
  try {
    const buf = readFileSync(join(process.cwd(), "public/assets/omg-logo.png"));
    cached = `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    cached = null;
  }
  return cached;
}
