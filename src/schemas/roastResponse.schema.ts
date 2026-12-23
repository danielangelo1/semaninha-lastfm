import { z } from "zod";

/** What api/roast.ts answers */
export const roastResponseSchema = z.object({
  verdict: z.string(),
  /** Jokes about one artist, track or album each */
  burns: z.array(z.object({ target: z.string(), joke: z.string() })),
  closing: z.string(),
  /** 0 to 10 */
  score: z.number(),
  /** Most played artists, for the photos */
  artists: z.array(z.string()),
});
