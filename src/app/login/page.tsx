"use client";

import React, { useState, useEffect, Suspense } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { isSignedIn, loginMember } from "@/app/actions/member-actions";
import { chatLink } from "@/lib/store";
import { maybeSignedIn, nextPage } from "@/lib/next-page";

function LoginForm() {
  const router = useRouter();
  const search = useSearchParams().toString();
  const next = nextPage(search);

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (maybeSignedIn()) isSignedIn().then((yes) => { if (yes) router.replace(next); }).catch(() => {});
  }, [router, next]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await loginMember(form);
    setLoading(false);
    if (res.success) {
      router.push(next);
      router.refresh();
    } else {
      setError(res.error ?? "Could not log you in. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 460, display: "grid", gap: 18 }}>
      {error && <p role="alert" style={{ fontWeight: 700 }}>{error}</p>}
      <label className="field">
        <span>Email</span>
        <input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
      </label>
      <label className="field">
        <span>Password</span>
        <input type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
      </label>
      <button type="submit" className="btn btn-big" disabled={loading}>{loading ? "Logging in…" : "Log in"}</button>
      <p>Forgot your password? <a className="text-link" href={chatLink("Hi Vault 6, I forgot the password for my account. My email is: ")} target="_blank" rel="noopener noreferrer">Ask us for a new one on WhatsApp</a></p>
      <p>New here? <Link href={search ? `/join?${search}` : "/join"} className="text-link">Make an account</Link></p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="shop">
      <Header />
      <div className="gutter fill" style={{ paddingTop: 30, paddingBottom: 70 }}>
        <h1 className="display big-title" style={{ marginBottom: 34 }}>Welcome back</h1>
        <Suspense><LoginForm /></Suspense>
      </div>
      <Footer />
    </main>
  );
}
