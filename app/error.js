"use client";

export default function Problem({ reset }) {
  return (
    <main className="alone">
      <h1>This page could not be loaded.</h1>
      <p>The database did not answer. This is usually over in a moment.</p>
      <button type="button" className="btn btn-main" onClick={() => reset()}>Try again</button>
    </main>
  );
}
