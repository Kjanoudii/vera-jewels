"use client";

import { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import OrderSummary from "./OrderSummary";
import { fmtKD } from "@/lib/fmt";
import PhoneInput from "@/components/ui/PhoneInput";
import ResendVerificationButton from "@/app/me/ResendVerificationButton";
import {
  GCC_COUNTRIES,
  GCC_CODES,
  OTHER_COUNTRIES,
  GCC_NAME_TO_CODE,
  GCC_CODE_TO_NAME,
  ADDRESS_LAYOUT,
  NON_GCC_LAYOUT,
  REQUIRED_FIELDS,
  FIELD_LABELS,
  parseProfileAddress,
} from "@/lib/gccAddress";


function CheckoutAddressField({ field, value, onChange, inputClass, required }) {
  const label = (
    <label className="block text-[10px] tracking-[0.2em] uppercase text-text-muted mb-1.5">
      {field.label.replace(" *", "")}{required ? " *" : ""}
    </label>
  );

  if (field.type === "select") {
    return (
      <div>
        {label}
        <select required={required} value={value ?? ""} onChange={(e) => onChange(field.key, e.target.value)} className={inputClass}>
          <option value="">Select...</option>
          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    );
  }
  if (field.type === "textarea") {
    return (
      <div>
        {label}
        <textarea value={value ?? ""} onChange={(e) => onChange(field.key, e.target.value)} rows={2} className={inputClass} placeholder="Building name, nearby landmark, extra directions..." />
      </div>
    );
  }
  return (
    <div>
      {label}
      <input required={required} value={value ?? ""} onChange={(e) => onChange(field.key, e.target.value)} className={inputClass} />
    </div>
  );
}

export default function CheckoutForm({ user }) {
  const { items, total } = useCart();

  useEffect(() => {
    const check = () => {
      try {
        const stored = localStorage.getItem("vera_cart");
        const cartItems = stored ? JSON.parse(stored) : [];
        if (cartItems.length === 0) window.location.replace("/cart");
      } catch {}
    };
    check();
    window.addEventListener("pageshow", check);
    return () => window.removeEventListener("pageshow", check);
  }, []);

  const userCountry = user.country || "KW";
  const [country, setCountry] = useState(GCC_CODE_TO_NAME[userCountry] || "Kuwait");
  const [addressFields, setAddressFields] = useState(() => parseProfileAddress(user));
  const [phone, setPhone] = useState(user.phone ?? "");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [verificationError, setVerificationError] = useState(false);
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherResult, setVoucherResult] = useState(null);
  const [voucherError, setVoucherError] = useState("");
  const [voucherLoading, setVoucherLoading] = useState(false);

  const gccCode = GCC_NAME_TO_CODE[country];
  const layout = gccCode ? ADDRESS_LAYOUT[gccCode] : NON_GCC_LAYOUT;
  const requiredKeys = gccCode ? new Set(REQUIRED_FIELDS[gccCode]) : new Set(["address1", "city"]);

  function setField(key, value) {
    setAddressFields((prev) => ({ ...prev, [key]: value }));
  }

  function handleCountryChange(newCountry) {
    setCountry(newCountry);
    setAddressFields({});
  }

  async function applyVoucher() {
    if (!voucherCode.trim()) return;
    setVoucherLoading(true);
    setVoucherError("");
    setVoucherResult(null);
    const res = await fetch("/api/vouchers/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: voucherCode, subtotal: total }),
    });
    setVoucherLoading(false);
    if (!res.ok) { setVoucherError((await res.json()).error); return; }
    setVoucherResult(await res.json());
  }

  const finalTotal = voucherResult ? Math.max(0, total - voucherResult.discount) : total;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!items.length) { setError("Your cart is empty."); return; }

    for (const key of requiredKeys) {
      if (!addressFields[key]?.trim()) {
        setError(`${FIELD_LABELS[key] || key} is required.`);
        return;
      }
    }

    setError("");
    setSubmitting(true);

    const res = await fetch("/api/payment/initiate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        deliveryAddress: { ...addressFields, country },
        phone,
        notes,
        giftMessage: items.find((i) => i.isGift && i.giftMessage)?.giftMessage ?? null,
        paymentMethodId: 0,
        voucherCode: voucherResult ? voucherCode.toUpperCase().trim() : null,
        voucherDiscount: voucherResult?.discount ?? null,
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      let errMsg = "Something went wrong.";
      try { errMsg = (await res.json()).error || errMsg; } catch {}
      setVerificationError(res.status === 403 && errMsg.toLowerCase().includes("verify"));
      setError(errMsg);
      return;
    }

    const { paymentUrl } = await res.json();
    window.location.href = paymentUrl;
  }

  const inputClass =
    "w-full border border-border-soft px-3 py-2.5 text-sm font-light text-primary outline-none focus:border-topbar transition-colors bg-white";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="text-[10px] tracking-[0.3em] uppercase text-text-muted mb-5">Delivery Address</h2>
          <div className="space-y-4">

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-text-muted mb-1.5">Country *</label>
              <select
                value={country}
                onChange={(e) => handleCountryChange(e.target.value)}
                className={inputClass}
              >
                <optgroup label="GCC">
                  {GCC_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>{c.name}</option>
                  ))}
                </optgroup>
                <optgroup label="Other Countries">
                  {OTHER_COUNTRIES.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            {layout.map((row, rowIdx) => {
              if (row.length === 1) {
                const field = row[0];
                return (
                  <CheckoutAddressField
                    key={rowIdx}
                    field={field}
                    value={addressFields[field.key]}
                    onChange={setField}
                    inputClass={inputClass}
                    required={requiredKeys.has(field.key)}
                  />
                );
              }
              const gridClass = row.length === 3 ? "grid grid-cols-3 gap-4" : "grid grid-cols-2 gap-4";
              return (
                <div key={rowIdx} className={gridClass}>
                  {row.map((field) => (
                    <CheckoutAddressField
                      key={field.key}
                      field={field}
                      value={addressFields[field.key]}
                      onChange={setField}
                      inputClass={inputClass}
                      required={requiredKeys.has(field.key)}
                    />
                  ))}
                </div>
              );
            })}

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-text-muted mb-1.5">Phone Number *</label>
              <PhoneInput value={phone} onChange={setPhone} required />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-text-muted mb-1.5">Order Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={inputClass} placeholder="Any special instructions..." />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-[10px] tracking-[0.3em] uppercase text-text-muted mb-3">Voucher Code</h2>
          <div className="flex gap-2">
            <input
              value={voucherCode}
              onChange={(e) => { setVoucherCode(e.target.value.toUpperCase()); setVoucherResult(null); setVoucherError(""); }}
              placeholder="Enter code"
              className={`${inputClass} flex-1`}
            />
            <button type="button" onClick={applyVoucher} disabled={voucherLoading || !voucherCode.trim()}
              className="bg-topbar text-white text-xs tracking-widest uppercase px-5 hover:opacity-90 transition-opacity disabled:opacity-40 shrink-0">
              {voucherLoading ? "..." : "Apply"}
            </button>
          </div>
          {voucherError && <p className="text-xs text-red-500 mt-1.5">{voucherError}</p>}
          {voucherResult && (
            <p className="text-xs text-green-600 mt-1.5">
              {voucherResult.type === "percentage" ? `${voucherResult.value}%` : `${fmtKD(voucherResult.value)} KD`} off applied - saving {fmtKD(voucherResult.discount)} KD
            </p>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 px-4 py-3 text-sm font-light text-red-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <span>{error}</span>
            {verificationError && <ResendVerificationButton />}
          </div>
        )}

        <button type="submit" disabled={submitting || !items.length}
          className="w-full bg-topbar text-white text-xs tracking-[0.25em] uppercase py-4 hover:opacity-90 transition-opacity disabled:opacity-40">
          {submitting ? "Redirecting to payment..." : "Proceed to Payment"}
        </button>
      </form>

      <OrderSummary items={items} total={total} discount={voucherResult?.discount} finalTotal={finalTotal} />
    </div>
  );
}
