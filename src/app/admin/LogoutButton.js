"use client";

export default function LogoutButton() {
  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/account";
  }

  return (
    <button onClick={handleLogout} className="text-xs text-white/40 hover:text-white/70 transition-colors">
      Sign out
    </button>
  );
}
