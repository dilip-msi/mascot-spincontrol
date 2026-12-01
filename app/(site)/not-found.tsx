import Link from "next/link";

export default function NotFound() {
  return (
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
  );
}
