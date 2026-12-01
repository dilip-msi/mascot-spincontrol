import type { Metadata } from "next";
import KeystaticApp from "./keystatic";

export const metadata: Metadata = {
  title: "Website editor · Mascot Spincontrol",
  robots: { index: false, follow: false },
};

// Root layout for the CMS admin at /keystatic (separate from the public site).
export default function KeystaticLayout() {
  return (
    <html lang="en">
      <body>
        <KeystaticApp />
      </body>
    </html>
  );
}
