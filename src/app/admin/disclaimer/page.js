"use client";

export const dynamic = 'force-dynamic'


import { useState, useEffect } from "react";

export default function DisclaimerPage() {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/disclaimer")
      .then((r) => r.json())
      .then((d) => { setValue(d.value ?? ""); setLoading(false); });
  }, []);

  async function handleSave() {
    setSaving(true);
    await fetch("/api/admin/disclaimer", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="max-w-2xl p-8">
      <h1 className="text-xl font-semibold text-primary mb-1">Disclaimer</h1>
      <p className="text-sm text-text-muted mb-6">This text appears on every invoice and quotation PDF.</p>

      {loading ? (
        <p className="text-sm text-text-muted">Loading...</p>
      ) : (
        <>
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            rows={6}
            className="w-full border border-border-soft rounded px-4 py-3 text-sm text-primary resize-y outline-none focus:border-topbar transition-colors font-sans"
          />
          <button
            onClick={handleSave}
            disabled={saving}
            className="mt-4 bg-topbar text-white text-xs tracking-[0.2em] uppercase px-8 py-3 hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            {saved ? "Saved!" : saving ? "Saving..." : "Save"}
          </button>
        </>
      )}
    </div>
  );
}
