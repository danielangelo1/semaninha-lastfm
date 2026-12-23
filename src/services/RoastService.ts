import axios, { isAxiosError } from "axios";
import { AppError, ErrorKey } from "../helpers/errors.helper";
import { roastResponseSchema } from "../schemas/roastResponse.schema";
import { RoastData, RoastRequest } from "../types/lab";

const ERROR_BY_STATUS: Record<number, ErrorKey> = {
  // The function only refuses usernames Last.fm wouldn't accept either
  400: "userNotFound",
  404: "userNotFound",
  422: "notEnoughScrobbles",
};

/**
 * The roast written by api/roast.ts. Not retried here: the function already
 * retries, and every call that reaches it can cost a model request.
 */
export const fetchRoast = async ({ username, period, language }: RoastRequest): Promise<RoastData> => {
  try {
    const { data } = await axios.get("/api/roast", {
      // Last.fm ignores casing, so share one CDN copy between spellings
      params: { user: username.toLowerCase(), period, lang: language },
    });
    return { username, period, ...roastResponseSchema.parse(data) };
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    throw new AppError(
      (status && ERROR_BY_STATUS[status]) || "roastFailed",
      error instanceof Error ? error.message : undefined,
    );
  }
};
