"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isSignedIn, registerMember } from "@/app/actions/member-actions";
import { maybeSignedIn, nextPage } from "@/lib/next-page";

/** gift: what the welcome voucher gives, or "" */
export function JoinForm({ gift }: { gift: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (maybeSignedIn()) isSignedIn().then((yes) => { if (yes) router.replace(nextPage(location.search)); }).catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await registerMember(form);
    setLoading(false);
    if (res.success) {
      setSuccess(true);
      setTimeout(() => router.push(nextPage(location.search)), 1200);
    } else {
      setError(res.error ?? "Could not make your account. Please try again.");
    }
  };

  return (
    <main className="shop">
      <Header />
      <div className="gutter fill" style={{ paddingTop: 30, paddingBottom: 70 }}>
        <h1 className="display big-title">Make yourself at home</h1>
        <div style={{ margin: "16px 0 34px", maxWidth: "32em" }}>
          <p>An account keeps your orders and the figures you’re watching in one place.</p>
          {gift && <p className="note" style={{ marginTop: 10, fontSize: 21, lineHeight: 1.35 }}>Join and get {gift}. Once for each person, in Malaysia.</p>}
        </div>
        {success ? (
          <p role="status" style={{ fontWeight: 700 }}>Your account is ready. Taking you there…</p>
        ) : (
          <form onSubmit={handleSubmit} style={{ maxWidth: 460, display: "grid", gap: 18 }}>
            {error && <p role="alert" style={{ fontWeight: 700 }}>{error}</p>}
            <label className="field">
              <span>Full name</span>
              <input type="text" required autoComplete="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </label>
            <label className="field">
              <span>Email</span>
              <input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </label>
            <label className="field">
              <span>Password, at least 8 characters</span>
              <input type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
            </label>
            <button type="submit" className="btn btn-big" disabled={loading}>{loading ? "Making your account…" : "Make my account"}</button>
            <p>Already have one? <Link href="/login" className="text-link">Log in</Link></p>
          </form>
        )}
      </div>
      <Footer />
    </main>
  );
}
