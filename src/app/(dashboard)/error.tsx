"use client";

import { Button } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="max-w-md space-y-3">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-muted">The page couldn’t be shown. Try again, and if it keeps happening, contact support.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}