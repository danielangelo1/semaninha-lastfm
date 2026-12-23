import { z } from "zod";

/** What api/roast.ts answers */
export const roastResponseSchema = z.object({
  year: z.number(),
  headline: z.string(),
  roast: z.string(),
  scrobbles: z.number(),
  /** Most played artists, for the photos */
  artists: z.array(z.string()),
});
