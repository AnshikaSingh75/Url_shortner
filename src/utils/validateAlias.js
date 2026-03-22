const ALIAS_REGEX = /^[a-zA-Z0-9_-]{3,30}$/;

// Reserved slugs that would clash with existing API routes or
// well-known paths — an alias like "health" or "api" would silently
// shadow a real endpoint if ever moved to the root router.
const RESERVED = new Set([
  "api", "health", "admin", "login", "logout",
  "signup", "register", "dashboard", "shorten", "stats",
]);

/**
 * Returns null if the alias is valid, or an error message string if not.
 * Caller decides how to surface the message (400, 422, etc.)
 */
export const validateAlias = (alias) => {
  if (!ALIAS_REGEX.test(alias)) {
    return "Alias must be 3–30 characters and contain only letters, numbers, hyphens, or underscores.";
  }

  if (RESERVED.has(alias.toLowerCase())) {
    return `"${alias}" is a reserved word and cannot be used as an alias.`;
  }

  return null; // valid
};
