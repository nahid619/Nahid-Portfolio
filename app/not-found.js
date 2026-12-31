import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="alone">
      <h1>This page does not exist.</h1>
      <p>The link may be old, or the address has a typing mistake.</p>
      <Link href="/" className="btn btn-main">Go to the portfolio</Link>
    </main>
  );
}
