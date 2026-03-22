/**
 * Returns true if the string is a valid http/https URL.
 * Uses the native URL constructor — no extra dependencies needed.
 */
export const isValidUrl = (string) => {
  try {
    const url = new URL(string);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};
