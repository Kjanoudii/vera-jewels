"use client";

import { useState } from "react";

export default function ResendVerificationButton() {
  const [state, setState] = useState("idle"); // idle | loading | sent | error

  async function handleResend() {
    setState("loading");
    const res = await fetch("/api/auth/resend-verification", { method: "POST" });
    setState(res.ok ? "sent" : "error");
  }

  if (state === "sent") return <span className="text-amber-800 font-light">Verification email sent - check your inbox.</span>;
  if (state === "error") return <span className="text-red-600 font-light">Failed to send. Try again later.</span>;

  return (
    <button
      onClick={handleResend}
      disabled={state === "loading"}
      className="underline underline-offset-2 hover:opacity-70 transition-opacity disabled:opacity-50"
    >
      {state === "loading" ? "Sending..." : "Resend verification email"}
    </button>
  );
}
