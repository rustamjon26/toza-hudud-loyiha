"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { uz } from "@/lib/i18n/uz";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("+998901111111");
  const [password, setPassword] = useState("Demo1234!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      phone,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError(uz.auth.invalid);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface px-4">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 20% 20%, #abffbf55 0%, transparent 45%), radial-gradient(ellipse at 80% 80%, #e7eeff 0%, transparent 50%), linear-gradient(160deg, #f9f9ff 0%, #f0f3ff 100%)",
        }}
      />

      <div className="relative w-full max-w-md rounded-card bg-surface-container-lowest p-8 shadow-soft">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-card bg-primary text-on-primary">
            <span className="material-symbols-outlined text-3xl">eco</span>
          </div>
          <h1 className="text-2xl font-bold text-primary">{uz.app.name}</h1>
          <p className="mt-1 text-sm text-on-surface-variant">{uz.app.tagline}</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-on-surface">
              {uz.auth.phone}
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-card border border-outline-variant/50 bg-surface-container-low px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              required
              autoComplete="username"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-on-surface">
              {uz.auth.password}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-card border border-outline-variant/50 bg-surface-container-low px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              required
              autoComplete="current-password"
            />
          </div>

          {error ? (
            <p className="rounded-card bg-error-container/60 px-3 py-2 text-sm text-error">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-card bg-primary py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-container disabled:opacity-60"
          >
            {loading ? uz.common.loading : uz.auth.submit}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-on-surface-variant">
          {uz.common.demoCreds}
        </p>
      </div>
    </div>
  );
}
