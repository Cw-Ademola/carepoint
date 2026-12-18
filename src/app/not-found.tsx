import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-8">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-muted">That address doesn’t exist.</p>
      <Link href="/dashboard" className="text-brand underline">Go to dashboard</Link>
    </main>
  );
}