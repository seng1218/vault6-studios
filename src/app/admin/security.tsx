"use client";

import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { disableTOTP, setupTOTP } from "@/app/actions/auth-actions";
import type { Run } from "./page";

export function Security({ on, run, busy }: { on: boolean; run: Run; busy: boolean }) {
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);

  const turnOn = () => run(async () => {
    const info = await setupTOTP();
    setSetup(info);
    return info ? { success: true } : { success: false, error: "Could not turn it on. Please log in again." };
  }, "Two-step login is on. Scan the code below before you leave this page.");

  const turnOff = () => {
    if (!confirm("Turn off two-step login? Only the admin key will be needed to log in.")) return;
    setSetup(null);
    run(disableTOTP, "Two-step login is off.");
  };

  return (
    <section className="admin-list">
      <h2 className="display">Login security</h2>
      <div className="admin-card">
        <h3 className="display">Two-step login is {on ? "on" : "off"}</h3>
        <p>{on ? "Logging in needs your admin key and a 6-digit code from the authenticator app on your phone." : "Logging in needs only your admin key. Turn this on to also ask for a code from your phone."}</p>
        <div>{on
          ? <button type="button" className="btn-line" disabled={busy} onClick={turnOff}>Turn off</button>
          : <button type="button" className="btn" disabled={busy} onClick={turnOn}>Turn on</button>}
        </div>
        {on && setup && (
          <div className="admin-list">
            <p style={{ fontWeight: 700 }}>Scan this now. It won’t be shown again, and without it you can’t log in.</p>
            <ol style={{ listStyle: "decimal", paddingLeft: 22 }}>
              <li>Open an authenticator app on your phone, such as Google or Microsoft Authenticator.</li>
              <li>Choose to add an account, then scan the code.</li>
              <li>Log out here and back in to check it works.</li>
            </ol>
            <div style={{ background: "#fff", padding: 16, width: "fit-content" }}><QRCodeSVG value={setup.uri} size={190} level="M" /></div>
            <details>
              <summary style={{ cursor: "pointer" }}>I can’t scan it</summary>
              <p>Type this into the app instead: <code style={{ userSelect: "all" }}>{setup.secret}</code></p>
            </details>
          </div>
        )}
      </div>
    </section>
  );
}
