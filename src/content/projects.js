import legal from "./projects/property-legal-assistant.json";
import soa from "./projects/sales-order-automation.json";
import copilot from "./projects/sales-order-copilot.json";
import school from "./projects/school-management.json";

/** Project content by slug, in the order the home page lists them. */
export const PROJECTS = Object.fromEntries([soa, copilot, legal, school].map((p) => [p.slug, p]));
