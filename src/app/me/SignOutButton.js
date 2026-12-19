"use client";

export default function SignOutButton() {
  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/account";
  }

  return (
    <button onClick={handleSignOut} className="text-xs tracking-[0.2em] uppercase text-text-muted hover:text-primary transition-colors">
      Sign Out
    </button>
  );
}
