"use client";

import Link from "next/link";
import { trackEvent } from "@/lib/analytics";

/**
 * "Inquire Now" on a test's page: opens the contact form for that test and
 * tells Google Analytics which test the visitor asked about ("inquire_click",
 * live in GA4 → Realtime), even if they never send the form.
 */
export function InquireLink({ service, className }: { service: string; className?: string }) {
  return (
    <Link
      href={`/pages/contact?service=${encodeURIComponent(service)}`}
      className={className}
      onClick={() => trackEvent("inquire_click", { service })}
    >
      Inquire Now
    </Link>
  );
}
