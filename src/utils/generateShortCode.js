import { nanoid } from "nanoid";
import Url from "../models/Url.model.js";

const SHORT_CODE_LENGTH = 7;

/**
 * Generates a unique short code and verifies it doesn't already
 * exist in the database before returning it.
 *
 * Retries automatically on the rare chance of a collision.
 */
export const generateShortCode = async (length = SHORT_CODE_LENGTH) => {
  const MAX_RETRIES = 5;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const code = nanoid(length);
    const exists = await Url.exists({ shortCode: code });

    if (!exists) return code;

    console.warn(`Short code collision on attempt ${attempt}: "${code}". Retrying...`);
  }

  throw new Error("Failed to generate a unique short code. Please try again.");
};
