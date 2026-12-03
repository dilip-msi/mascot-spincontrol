import { twMerge, type ClassNameValue } from "tailwind-merge";

/**
 * Joins Tailwind class lists; later classes win over earlier conflicting ones
 * (e.g. cn(section, "pb-0") drops the section's own bottom padding).
 * Falsy values are skipped, so conditions can be written inline.
 */
export function cn(...classes: ClassNameValue[]) {
  return twMerge(classes);
}
