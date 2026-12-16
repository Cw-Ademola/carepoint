"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { requestPasswordReset } from "@/services/auth";

export default function ForgotPasswordPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email"));
    setStatus("sending");
    await requestPasswordReset(email);
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div className="space-y-3">
        <p role="status">If that account exists, a reset link has been sent.</p>
        <Link href="/reset-password?token=demo-token" className="text-brand underline">
          Open demo reset link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h1 className="text-2xl font-bold">Forgot password</h1>
      <Input label="Email" name="email" type="email" required />
      <Button type="submit" isLoading={status === "sending"} className="w-full">Send reset link</Button>
      <Link href="/login" className="block text-sm text-brand underline">Back to login</Link>
    </form>
  );
}