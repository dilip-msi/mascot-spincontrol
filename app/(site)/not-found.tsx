import Link from "next/link";
import { pageTitle, section } from "@/components/ui/styles";
import { cn } from "@/lib/cn";

// The title keeps a 16px bottom margin at every width.
const notFoundBox = "mx-auto max-w-[600px] p-12 text-center [&_a]:underline";

export default function NotFound() {
  return (
    <section className={section}>
      <div className={notFoundBox}>
        <h1 className={cn(pageTitle, "mb-4 md:mb-4")}>
          Page not found
        </h1>
        <p>We&rsquo;re sorry, but the page you&rsquo;re looking for could not be found.</p>
        <p>
          Go back to our <Link href="/">Home page</Link> or view our{" "}
          <Link href="/pages/product-testing">range of services</Link>.
        </p>
      </div>
    </section>
  );
}
