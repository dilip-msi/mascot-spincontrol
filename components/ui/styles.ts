/**
 * Shared Tailwind class lists for the site's building blocks, so sections and
 * pages stay consistent. Combine and override them with cn() from "@/lib/cn".
 *
 * Mobile first: un-prefixed classes are phones, `md:` is ≥768px (the live
 * theme's breakpoint). Measurements are matched to the live Shopify theme.
 */

/* ----------------------------------------------------------------- layout -- */

/** A page section: 72px / 48px padding on desktop, 32px / 16px on phones. */
export const section = "px-(--section-x) py-(--section-y)";

/** Light grey section background (CMS "Background: Light grey"). */
export const sectionLight = "bg-light";

/** CMS "Space above" off: no top padding; live sections still overlap 4px. */
export const flushTop = "-mt-1 pt-0";

/** CMS "Space below" off. */
export const flushBottom = "pb-0";

/** Content column widths. */
export const container = "mx-auto max-w-page";
export const containerWide = "mx-auto max-w-wide";
export const containerMedium = "mx-auto max-w-medium";
export const containerSmall = "mx-auto max-w-small";
export const containerNarrow = "mx-auto max-w-narrow";

/* ------------------------------------------------------------- typography -- */

/** Centred section heading: its top sits 65px into the section, content 25px below. */
export const sectionHeading =
  "-mt-[5.5px] mb-4 text-center text-[22px] leading-[27.5px] tracking-[0.55px] md:-mt-[7px] md:mb-[25px] md:text-[28px] md:leading-[35px] md:tracking-[0.7px]";

/** Page title (h1) under the breadcrumb. */
export const pageTitle =
  "mb-[27px] text-center text-[22px] leading-[27.5px] tracking-[0.55px] md:mb-[25px] md:text-[28px] md:leading-[35px] md:tracking-[0.7px]";

/**
 * Wrapper around <Breadcrumbs> on content pages: the bar, then the title 72px
 * lower on desktop. On phones the crumbs sit on a 22.5px line and the title is
 * 51px below. (The bottom margin collapses with the list's own 24px margin.)
 */
export const pageCrumbs = "mb-[28.5px] pt-px [&_ol]:leading-[22.5px] md:mb-[67px] md:pt-[5px] md:[&_ol]:leading-[18px]";

/** Breadcrumb with nothing under it (its own 26px bar; 23px on phones). Use with pageCrumbs. */
export const pageCrumbsOnly = "mb-0 md:mb-0 [&_ol]:mb-[0.5px] md:[&_ol]:mb-[3px]";

/* ------------------------------------------------------------------ grids -- */

/** Service cards: 4 across (2 on phones). */
export const cardGrid = "grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-8";

/** Blog article cards: 3 across (1 on phones). */
export const articleGrid = "grid grid-cols-1 gap-8 md:grid-cols-3";

/** Hidden visually, still read by screen readers. */
export const visuallyHidden = "absolute h-px w-px overflow-hidden whitespace-nowrap [clip:rect(0_0_0_0)]";

/* ---------------------------------------------------------------- buttons -- */

/** Brown uppercase button (Download Brochure, View more …). */
export const button =
  "inline-flex h-[45px] cursor-pointer items-center justify-center rounded-[2px] border-0 bg-brand px-4 font-body text-[13px] tracking-[1px] text-white uppercase md:text-[14px]";

/** Smaller, bold, not uppercase. (Phones keep the 13px button size, as live.) */
export const buttonSmall = "h-9 font-bold tracking-[0.3px] normal-case md:text-[12px]";

/** "Inquire Now" on service pages (use with `button`; phones keep its 13px size, as live). */
export const buttonInquire =
  "h-[45px] w-full rounded-[4px] bg-accent px-8 py-3 font-medium tracking-normal text-[#202223] normal-case md:text-[14px]";

/** A row that centres a button and is exactly as tall as it. */
export const buttonRow = "flex justify-center";

/** Small uppercase underlined link ("View collection", "Continue reading"). */
export const textLink =
  "inline-block border-b border-current pb-[2px] align-top font-body text-[13px] leading-[13px] tracking-[1px] uppercase";
