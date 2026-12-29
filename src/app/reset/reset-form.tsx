"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { choosePassword } from "@/app/actions/member-actions";
import { chatLink } from "@/lib/store";

/** For a member who got a link from the shop. The proof is the part of the address after #. */
export function ResetForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const res = await choosePassword(window.location.hash.slice(1), password).catch(() => ({ success: false, error: "We couldn’t reach the shop. Please try again." }));
    if (res.success) {
      router.replace("/member");
      return router.refresh();
    }
    setSaving(false);
    setError(res.error ?? "That did not work. Please try again.");
  };

  return (
    <form onSubmit={save} style={{ maxWidth: 460, display: "grid", gap: 18 }}>
      {error && <p role="alert" style={{ fontWeight: 700 }}>{error}</p>}
      <label className="field">
        <span>New password, at least 8 characters</span>
        <input type={shown ? "text" : "password"} name="password" required minLength={8} maxLength={200} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <label style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 44, cursor: "pointer" }}>
        <input type="checkbox" checked={shown} onChange={(e) => setShown(e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--foreground)" }} />
        Show what I’m typing
      </label>
      <button type="submit" className="btn btn-big" disabled={saving}>{saving ? "Saving…" : "Save and log in"}</button>
      <p>You’ll be logged out on your other devices. <a className="text-link" href={chatLink("Hi Vault 6, I need a new link to choose my password. My email is: ")} target="_blank" rel="noopener noreferrer">Ask us for a new link</a></p>
    </form>
  );
}
