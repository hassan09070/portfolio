"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.push("/admin/dashboard");
        router.refresh();
        return;
      }
      const body = await res.json().catch(() => null);
      setError(
        res.status === 429
          ? "Too many attempts — try again in an hour."
          : res.status === 503
            ? "Admin is not configured (ADMIN_PASSWORD / ADMIN_SECRET env vars missing)."
            : body?.error === "wrong_password"
              ? "Wrong password."
              : "Login failed."
      );
    } catch {
      setError("Network error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-[16px] border border-line bg-bg-elevated p-6"
      >
        <h1 className="font-display text-xl font-semibold text-ink">
          Admin login
        </h1>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          aria-label="Admin password"
          autoFocus
          className="mt-4 w-full rounded-[10px] border border-line bg-bg px-3 py-2 text-[14px] text-ink placeholder:text-ink-muted"
        />
        {error && <p className="mt-2 text-[13px] text-amber">{error}</p>}
        <button
          type="submit"
          disabled={!password || busy}
          className="mt-4 w-full rounded-full bg-accent px-4 py-2 text-[14px] font-medium text-accent-contrast disabled:opacity-50"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
