import aiMotivation from "./notes/ai-motivation.json";

/** Note content by slug, in the order the Notes page lists them. */
export const NOTES = Object.fromEntries([aiMotivation].map((n) => [n.slug, n]));
