"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { resetPassword } from "@/services/auth";

export function ResetPasswordForm({ token }: { token: string }) {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password"));

    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== data.get("confirm")) return setError("Passwords don't match.");

    setError("");
    setIsLoading(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed. Try again.");
    }
    setIsLoading(false);
  }

  if (done) {
    return (
      <p role="status">
        Password reset (demo only). <Link href="/login" className="text-brand underline">Log in</Link>
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold">Set a new password</h1>
      <Input label="New password" name="password" type="password" autoComplete="new-password" />
      <Input label="Confirm password" name="confirm" type="password" autoComplete="new-password" />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Button type="submit" isLoading={isLoading} className="w-full">Reset password</Button>
    </form>
  );
}