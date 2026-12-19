"use client";

import { useState } from "react";
import Image from "next/image";
import newsletterImg from "@/images/lets-connect.webp";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [alreadySubscribed, setAlreadySubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    const res = await fetch("/api/newsletter/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setSubmitting(false);
    if (data.alreadySubscribed) {
      setAlreadySubscribed(true);
    } else {
      setSubmitted(true);
    }
    setEmail("");
  }

  return (
    <section className="padding py-16 flex justify-center relative z-10 -mb-48">
      <div className="bg-[#f5efe5] flex items-stretch min-h-75 w-[80%]">
        <div className="p-5">
          <Image src={newsletterImg} alt="" width={400} height={0} />
        </div>

        <div className="flex-1 flex flex-col justify-center py-12 px-16">
          <h2 className="font-serif text-[52px] leading-12.5 uppercase text-black mb-4 tracking-widest">
            Let&apos;s Connect
          </h2>
          <p className="font-sans text-[15px] text-[#7a7a7a] mb-10">
            Be the first to discover our new collections, exclusive events and exhibitions.
          </p>

          {submitted ? (
            <p className="font-sans text-[#7a7a7a] tracking-widest text-sm">Thank you for subscribing.</p>
          ) : alreadySubscribed ? (
            <p className="font-sans text-[#7a7a7a] tracking-widest text-sm">You&apos;re already subscribed &mdash; we&apos;ll keep you posted.</p>
          ) : (
            <form onSubmit={handleSubmit} className="flex max-w-lg">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="EMAIL ADDRESS"
                required
                className="flex-1 border border-[#ccc] bg-transparent text-[11px] tracking-[0.25em] uppercase px-5 py-4 outline-none font-sans text-[#7a7a7a]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-topbar text-white text-[11px] tracking-[0.2em] uppercase px-10 py-4 hover:opacity-90 transition-opacity disabled:opacity-60 whitespace-nowrap"
              >
                {submitting ? "..." : "Send"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
