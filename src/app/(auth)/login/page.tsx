"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/features/auth/AuthProvider";

const showDemo = process.env.NEXT_PUBLIC_SHOW_DEMO === "true";

export default function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Already logged in (or just logged in): go to the dashboard
  useEffect(() => {
    if (!isLoading && user) router.replace("/dashboard");
  }, [isLoading, user, router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the page reloading
    const data = new FormData(event.currentTarget);
    setError("");
    setIsSubmitting(true);
    try {
      await login(String(data.get("email")), String(data.get("password")));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Try again.");
      setIsSubmitting(false);
    }
  }

  // Wait for the "who is logged in?" check before showing the form
  if (isLoading || user) return <p className="text-muted">Loading…</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold">Log in</h1>
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" isLoading={isSubmitting} className="w-full">
        Log in
      </Button>
      <Link href="/forgot-password" className="block text-sm text-brand underline">
        Forgot password?
      </Link>

      {showDemo && (
        <div className="rounded-lg bg-canvas p-3 text-sm text-muted">
          <p className="font-bold text-ink">Demo accounts</p>
          <p>reception@carepoint.test</p>
          <p>doctor@carepoint.test</p>
          <p>admin@carepoint.test</p>
          <p>Password: password123</p>
        </div>
      )}
    </form>
  );
}