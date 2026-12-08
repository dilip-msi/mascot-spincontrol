import type { Metadata } from "next";
import { Montserrat, Nunito_Sans, Work_Sans } from "next/font/google";
import { Analytics } from "@/components/layout/analytics";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getSettings } from "@/lib/content";
import { isTestDeployment } from "@/lib/seo";
import "@/styles/globals.css";

// The live Shopify theme uses these three Google Fonts.
const workSans = Work_Sans({ variable: "--font-work-sans", subsets: ["latin"], weight: ["400", "500", "600"] });
const nunitoSans = Nunito_Sans({ variable: "--font-nunito-sans", subsets: ["latin"], style: ["normal", "italic"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["400"] });
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const siteName = settings?.siteName || "Mascot Spincontrol";
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://mascotspincontrol.in"),
    // Same title format as the live site: "Page | Mascot Spincontrol India Pvt Ltd".
    title: { default: settings?.defaultSeo.title || siteName, template: `%s | ${siteName}` },
    // No site-wide meta description: Google would see the same text on every
    // page. Pages without their own use it only as share text (lib/seo.ts).
    ...(isTestDeployment ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      siteName,
      images: settings?.shareImage ? [settings.shareImage] : undefined,
    },
  };
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <html
      lang="en"
      className={`${workSans.variable} ${nunitoSans.variable} ${montserrat.variable} antialiased`}
    >
      <body>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <Analytics settings={settings?.analytics} />
      </body>
    </html>
  );
}
