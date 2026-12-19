"use client";

import { useState } from "react";

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", message: "" });

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() && !form.phone.trim()) {
      setError("Please provide at least an email or phone number.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Something went wrong. Please try again.");
        setSending(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
      setSending(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center p-12 lg:p-16 bg-topbar">
      <div className="absolute inset-0 bg-topbar/90" />
      {submitted ? (
        <p className="relative z-10 text-white font-light tracking-widest text-sm text-center">
          Thank you for your message. We&apos;ll be in touch soon.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-lg space-y-4">
          {error && <p className="text-red-300 text-xs">{error}</p>}
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder="First Name"
              required
              className="bg-topbar border border-white/20 text-peach placeholder:text-peach/60 px-4 py-3 text-sm outline-none w-full"
            />
            <input
              type="text"
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              placeholder="Last Name"
              className="bg-topbar border border-white/20 text-peach placeholder:text-peach/60 px-4 py-3 text-sm outline-none w-full"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email"
              className="bg-topbar border border-white/20 text-peach placeholder:text-peach/60 px-4 py-3 text-sm outline-none w-full"
            />
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+1 XXX XXX XXXX"
              className="bg-topbar border border-white/20 text-peach placeholder:text-peach/60 px-4 py-3 text-sm outline-none w-full"
            />
          </div>
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Message"
            rows={6}
            required
            className="bg-topbar border border-white/20 text-peach placeholder:text-peach/60 px-4 py-3 text-sm outline-none w-full resize-none"
          />
          <button
            type="submit"
            disabled={sending}
            className="w-full bg-cream text-topbar text-xs tracking-[0.2em] uppercase py-4 font-light hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </form>
      )}
    </div>
  );
}
