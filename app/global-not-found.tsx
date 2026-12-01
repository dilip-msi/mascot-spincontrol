import type { Metadata } from "next";
import { Montserrat, Nunito_Sans, Work_Sans } from "next/font/google";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "@/styles/globals.css";

// 404 for URLs that match no route. It bypasses the (site) layout, so it loads
// the fonts and renders the header/footer itself.
const workSans = Work_Sans({ variable: "--font-work-sans", subsets: ["latin"], weight: ["400", "500", "600"] });
const nunitoSans = Nunito_Sans({ variable: "--font-nunito-sans", subsets: ["latin"], style: ["normal", "italic"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["400"] });

export const metadata: Metadata = {
  title: "Page not found – Mascot Spincontrol India Pvt Ltd",
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${workSans.variable} ${nunitoSans.variable} ${montserrat.variable} antialiased`}>
      <body>
        <SiteHeader />
        <main id="main">
          <section className="section">
            <div className="not-found">
              <h1 className="page-title" style={{ marginBottom: 16 }}>
                Page not found
              </h1>
              <p>We&rsquo;re sorry, but the page you&rsquo;re looking for could not be found.</p>
              <p>
                Go back to our <Link href="/">Home page</Link> or view our{" "}
                <Link href="/pages/product-testing">range of services</Link>.
              </p>
            </div>
          </section>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
