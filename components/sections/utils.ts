/**
 * Helpers for reading CMS block values.
 *
 * Block fields arrive as loosely typed values from Keystatic (empty strings,
 * missing keys), so every section reads them through these guards.
 */

export type Row = Record<string, unknown>;

/** Props every section component receives. */
export type SectionProps = { value: Row; isFirst: boolean };

/** Non-empty string, otherwise null. */
export const str = (v: unknown) => (typeof v === "string" && v.length > 0 ? v : null);

export const num = (v: unknown, fallback: number) => (typeof v === "number" ? v : fallback);

export const rows = (v: unknown) => (Array.isArray(v) ? (v as Row[]) : []);

/** Section class for the CMS "Background" option (white / light grey). */
export const sectionClass = (v: Row) => (v.background === "light" ? "section section--light" : "section");
