/**
 * Helpers for reading CMS block values.
 *
 * Block fields arrive as loosely typed values from Keystatic (empty strings,
 * missing keys), so every section reads them through these guards.
 */

import type { Crumb } from "@/components/ui/breadcrumbs";

export type Row = Record<string, unknown>;

/** What a section may need to know about the page it sits on. */
export type SectionContext = {
  /** Page title (used by the "Breadcrumb & page title" block). */
  title?: string;
  crumbs?: Crumb[];
};

/** Props every section component receives. */
export type SectionProps = { value: Row; isFirst: boolean; context: SectionContext };

/** Non-empty string, otherwise null. */
export const str = (v: unknown) => (typeof v === "string" && v.length > 0 ? v : null);

export const num = (v: unknown, fallback: number) => (typeof v === "number" ? v : fallback);

export const rows = (v: unknown) => (Array.isArray(v) ? (v as Row[]) : []);

/** Section class for the CMS "Background" option (white / light grey). */
export const sectionClass = (v: Row) => (v.background === "light" ? "section section--light" : "section");
