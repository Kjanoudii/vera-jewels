"use client";

export const dynamic = 'force-dynamic'


import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { mediaUrl } from "@/lib/media";
import PhoneInput from "@/components/ui/PhoneInput";
import { fmtKD } from "@/lib/fmt";

const GOVERNORATES = ["Kuwait City", "Hawalli", "Farwaniya", "Ahmadi", "Jahra", "Mubarak Al-Kabeer"];

const PAYMENT_METHODS = [
  { value: "knet",          label: "KNET" },
  { value: "visa",          label: "VISA" },
  { value: "mastercard",    label: "Mastercard" },
  { value: "wire_transfer", label: "Wire Transfer" },
  { value: "payment_link",  label: "Payment Link" },
];

function newLine() {
  return { id: Date.now() + Math.random(), name: "", description: "", goldColor: "", weight: "", carats: "", price: "", cost: "", qty: 1, imageUrl: null };
}

function MediaPickerModal({ onSelect, onClose }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/upload/list").then((r) => r.json()).then((data) => { setFiles(data); setLoading(false); });
  }, []);

  async function handleUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append("files", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    if (res.ok) {
      const { urls } = await res.json();
      if (urls?.[0]) onSelect(urls[0]);
    }
    setUploading(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white w-170 max-h-[80vh] flex flex-col rounded shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-xs tracking-widest uppercase text-gray-500">Select Image</h3>
          <div className="flex items-center gap-3">
            <label className={`text-xs tracking-widest uppercase px-4 py-2 border border-topbar text-topbar cursor-pointer hover:bg-topbar hover:text-white transition-colors ${uploading ? "opacity-50 pointer-events-none" : ""}`}>
              {uploading ? "Uploading..." : "+ Upload New"}
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl leading-none">×</button>
          </div>
        </div>
        <div className="overflow-y-auto p-4">
          {loading ? (
            <p className="text-sm text-gray-400 text-center py-8">Loading...</p>
          ) : files.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No images uploaded yet.</p>
          ) : (
            <div className="grid grid-cols-5 gap-3">
              {files.map((f) => (
                <button key={f.url} onClick={() => onSelect(f.url)} className="aspect-square border border-gray-100 hover:border-topbar transition-colors overflow-hidden rounded">
                  <img src={f.url} alt={f.name} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CustomOrderPage() {
  const router = useRouter();

  const [lines, setLines] = useState([newLine()]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [address, setAddress] = useState({ governorate: "", area: "Kuwait", block: "", street: "", house: "", floor: "", apartment: "" });
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("knet");
  const [paymentType, setPaymentType] = useState("full");
  const [downPaymentAmount, setDownPaymentAmount] = useState("");
  const [orderStatus, setOrderStatus] = useState("processing");
  const [disclaimer, setDisclaimer] = useState("");
  const [referencePhoto, setReferencePhoto] = useState(null);
  const [refPhotoUploading, setRefPhotoUploading] = useState(false);
  const [discount, setDiscount] = useState({ type: "none", value: "" });
  const [orderDate, setOrderDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [mediaPickerLine, setMediaPickerLine] = useState(null);

  const [suggestions, setSuggestions] = useState([]);
  const [showPhoneDrop, setShowPhoneDrop] = useState(false);
  const [showEmailDrop, setShowEmailDrop] = useState(false);
  const timerRef = useRef(null);
  const phoneWrapRef = useRef(null);
  const emailWrapRef = useRef(null);

  async function doSearch(q) {
    const res = await fetch(`/api/admin/customers/search?q=${encodeURIComponent(q)}`);
    if (res.ok) { const data = await res.json(); setSuggestions(data); return data.length > 0; }
    return false;
  }

  useEffect(() => {
    clearTimeout(timerRef.current);
    const q = customerPhone.trim();
    if (q.length < 3) { setSuggestions([]); setShowPhoneDrop(false); return; }
    timerRef.current = setTimeout(async () => {
      const ok = await doSearch(q);
      setShowPhoneDrop(ok); setShowEmailDrop(false);
    }, 300);
    return () => clearTimeout(timerRef.current);
  }, [customerPhone]);

  useEffect(() => {
    clearTimeout(timerRef.current);
    const q = customerEmail.trim();
    if (q.length < 3) { setSuggestions([]); setShowEmailDrop(false); return; }
    timerRef.current = setTimeout(async () => {
      const ok = await doSearch(q);
      setShowEmailDrop(ok); setShowPhoneDrop(false);
    }, 300);
    return () => clearTimeout(timerRef.current);
  }, [customerEmail]);

  useEffect(() => {
    function handleClick(e) {
      if (phoneWrapRef.current && !phoneWrapRef.current.contains(e.target)) setShowPhoneDrop(false);
      if (emailWrapRef.current && !emailWrapRef.current.contains(e.target)) setShowEmailDrop(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function fillCustomer(user) {
    setCustomerName(user.name ?? "");
    setCustomerPhone(user.phone ?? "");
    setCustomerEmail(user.email ?? "");
    setAddress({
      governorate: user.governorate ?? "",
      area: user.area ?? "",
      block: user.block ?? "",
      street: user.street ?? "",
      house: user.house ?? "",
      floor: user.floor ?? "",
      apartment: user.apartment ?? "",
      details: user.addressDetails ?? "",
    });
    setShowPhoneDrop(false);
    setShowEmailDrop(false);
  }

  function setLine(id, field, value) {
    setLines((prev) => prev.map((l) => l.id === id ? { ...l, [field]: value } : l));
  }

  function removeLine(id) {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }

  async function handleRefPhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setRefPhotoUploading(true);
    const form = new FormData();
    form.append("files", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    if (res.ok) {
      const { urls } = await res.json();
      if (urls?.[0]) setReferencePhoto(urls[0]);
    }
    setRefPhotoUploading(false);
    e.target.value = "";
  }

  function setAddr(field, value) {
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  const validLines = lines.filter((l) => l.name.trim() && parseFloat(l.price) > 0);
  const subtotal = validLines.reduce((sum, l) => sum + parseFloat(l.price) * l.qty, 0);

  function orderTotal() {
    if (discount.type === "percentage") return subtotal * (1 - (parseFloat(discount.value) || 0) / 100);
    if (discount.type === "fixed") return Math.max(0, subtotal - (parseFloat(discount.value) || 0));
    return subtotal;
  }

  async function handleSubmit() {
    if (!validLines.length) { setError("Add at least one line item with a name and price."); return; }
    if (!customerName.trim()) { setError("Customer name is required."); return; }
    if (!customerPhone.trim()) { setError("Customer phone number is required."); return; }
    setError("");
    setSaving(true);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        customerPhone,
        customerEmail,
        notes,
        paymentMethod,
        source: "custom",
        orderDate: orderDate || null,
        status: orderStatus,
        downPaymentAmount: paymentType === "down_payment" && downPaymentAmount !== "" ? parseFloat(downPaymentAmount) : null,
        referencePhoto: referencePhoto ?? null,
        disclaimer: disclaimer.trim() || null,
        deliveryAddress: { ...address },
        orderDiscount: discount.type === "none" ? null : { type: discount.type, value: parseFloat(discount.value) || 0 },
        items: validLines.map((l) => ({
          productId: null,
          productName: l.name.trim(),
          productDescription: l.description.trim() || null,
          price: parseFloat(l.price),
          cost: l.cost !== "" ? parseFloat(l.cost) : null,
          quantity: l.qty,
          weight: l.weight !== "" ? parseFloat(l.weight) : null,
          carats: l.carats !== "" ? parseFloat(l.carats) : null,
          goldColor: l.goldColor.trim() || null,
          imageUrl: l.imageUrl || null,
        })),
      }),
    });

    setSaving(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Failed to create order.");
      return;
    }

    const order = await res.json();

    if (paymentMethod === "payment_link") {
      const linkRes = await fetch(`/api/orders/${order.id}/payment-link`, { method: "POST" });
      const linkData = await linkRes.json();
      setSuccess({ id: order.id, orderNumber: order.orderNumber, paymentLink: linkData.url || null, paymentLinkError: linkData.error || null });
    } else {
      setSuccess({ id: order.id, orderNumber: order.orderNumber });
    }
  }

  const inputClass = "w-full border border-gray-200 px-3 py-2.5 text-sm font-light text-gray-800 outline-none focus:border-topbar transition-colors bg-white";
  const labelClass = "block text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1.5";

  if (success) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="w-16 h-16 rounded-full bg-topbar/10 flex items-center justify-center">
          <svg className="w-8 h-8 text-topbar" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-xs tracking-widest uppercase text-gray-400 mb-2">Order Created</p>
          <p className="text-3xl font-light text-gray-800">{success.orderNumber}</p>
        </div>

        {success.paymentLink && (
          <div className="w-full max-w-lg bg-gray-50 border border-gray-200 rounded p-4 space-y-2">
            <p className="text-[10px] tracking-widest uppercase text-gray-400">Payment Link</p>
            <p className="text-xs text-gray-500 font-light break-all">{success.paymentLink}</p>
            <button
              onClick={() => navigator.clipboard.writeText(success.paymentLink)}
              className="text-xs tracking-widest uppercase text-topbar hover:underline"
            >
              Copy Link
            </button>
          </div>
        )}
        {success.paymentLinkError && (
          <p className="text-sm text-red-500 bg-red-50 px-4 py-3 rounded">{success.paymentLinkError}</p>
        )}

        <div className="flex gap-3">
          <button
            onClick={() => router.push(`/admin/orders/${success.id}`)}
            className="bg-topbar text-white text-xs tracking-widest uppercase px-8 py-3 hover:opacity-90 transition-opacity"
          >
            View Order
          </button>
          <button
            onClick={() => { setSuccess(null); setLines([newLine()]); setCustomerName(""); setCustomerPhone(""); setCustomerEmail(""); setAddress({ governorate: "", area: "Kuwait", block: "", street: "", house: "", floor: "", apartment: "" }); setNotes(""); setDiscount({ type: "none", value: "" }); }}
            className="border border-gray-200 text-gray-500 text-xs tracking-widest uppercase px-8 py-3 hover:border-topbar transition-colors"
          >
            New Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-10 space-y-8">
      {mediaPickerLine !== null && (
        <MediaPickerModal
          onSelect={(url) => { setLine(mediaPickerLine, "imageUrl", url); setMediaPickerLine(null); }}
          onClose={() => setMediaPickerLine(null)}
        />
      )}

      <div>
        <Link href="/admin/orders" className="text-xs text-gray-400 hover:text-gray-700 transition-colors inline-block mb-6">
          &lt; Back to orders
        </Link>
        <h1 className="text-2xl font-light text-gray-800">Custom Order</h1>
        <p className="text-sm text-gray-400 font-light mt-1">Create a one-off order with custom line items.</p>
      </div>

      {/* Line items */}
      <div className="space-y-3">
        <h2 className="text-xs tracking-widest uppercase text-gray-400 pb-2 border-b border-gray-100">Line Items</h2>

        <div className="bg-white border border-gray-200 rounded overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-topbar">
                <th className="text-left px-4 py-3 text-xs tracking-widest uppercase text-white/60 font-normal w-12">Photo</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Item</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest uppercase text-white/60 font-normal">Description</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest uppercase text-white/60 font-normal w-32">Gold Color</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest uppercase text-white/60 font-normal w-24">Weight (g)</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest uppercase text-white/60 font-normal w-24">Total CT.</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest uppercase text-white/60 font-normal w-32">Price (KD)</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest uppercase text-white/40 font-normal w-28">Cost (KD)</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest uppercase text-white/60 font-normal w-16">Qty</th>
                <th className="text-right px-4 py-3 text-xs tracking-widest uppercase text-white/60 font-normal w-28">Total</th>
                <th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line) => {
                const lineTotal = (parseFloat(line.price) || 0) * line.qty;
                return (
                  <tr key={line.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-3 py-2">
                      {line.imageUrl ? (
                        <div className="relative w-10 h-10 group">
                          <img src={mediaUrl(line.imageUrl)} alt="" className="w-10 h-10 object-cover rounded border border-gray-100 cursor-pointer" onClick={() => setMediaPickerLine(line.id)} />
                          <button onClick={() => setLine(line.id, "imageUrl", null)}
                            className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                        </div>
                      ) : (
                        <button type="button" onClick={() => setMediaPickerLine(line.id)}
                          className="w-10 h-10 border border-dashed rounded flex items-center justify-center cursor-pointer transition-colors border-gray-300 text-gray-300 hover:border-topbar hover:text-topbar">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <input value={line.name} onChange={(e) => setLine(line.id, "name", e.target.value)}
                        placeholder="e.g. Extra diamond setting"
                        className="w-full text-sm font-light text-gray-800 outline-none placeholder:text-gray-300 bg-transparent" />
                    </td>
                    <td className="px-4 py-2">
                      <input value={line.description} onChange={(e) => setLine(line.id, "description", e.target.value)}
                        placeholder="e.g. Yellow 4mm beads, 38cm, letter N"
                        className="w-full text-sm font-light text-gray-500 outline-none placeholder:text-gray-300 bg-transparent" />
                    </td>
                    <td className="px-4 py-2">
                      <input value={line.goldColor} onChange={(e) => setLine(line.id, "goldColor", e.target.value)}
                        placeholder="e.g. Yellow Gold"
                        className="w-full text-sm font-light text-gray-800 outline-none placeholder:text-gray-300 bg-transparent" />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" min="0" step="0.01" value={line.weight} onChange={(e) => setLine(line.id, "weight", e.target.value)} placeholder="-" className="w-full text-sm font-light text-gray-800 outline-none placeholder:text-gray-300 bg-transparent" />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" min="0" step="0.00001" value={line.carats} onChange={(e) => setLine(line.id, "carats", e.target.value)} placeholder="-" className="w-full text-sm font-light text-gray-800 outline-none placeholder:text-gray-300 bg-transparent" />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" min="0" step="0.001" value={line.price}
                        onChange={(e) => setLine(line.id, "price", e.target.value)} placeholder="0.000"
                        className="w-full text-sm font-light text-gray-800 outline-none placeholder:text-gray-300 bg-transparent" />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" min="0" step="0.001" value={line.cost}
                        onChange={(e) => setLine(line.id, "cost", e.target.value)} placeholder="-"
                        className="w-full text-sm font-light text-gray-400 outline-none placeholder:text-gray-200 bg-transparent" />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" min="1" value={line.qty}
                        onChange={(e) => setLine(line.id, "qty", Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full text-sm font-light text-gray-800 outline-none bg-transparent" />
                    </td>
                    <td className="px-4 py-2 text-right text-sm font-light text-gray-800">
                      {lineTotal > 0 ? `${fmtKD(lineTotal)} KD` : "-"}
                    </td>
                    <td className="px-4 py-2 text-center">
                      {lines.length > 1 && (
                        <button onClick={() => removeLine(line.id)} className="text-gray-200 hover:text-red-400 transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <button onClick={() => setLines((prev) => [...prev, newLine()])} className="text-xs text-topbar hover:underline">
          + Add line item
        </button>
      </div>

      {/* Customer + summary */}
      <div className="grid grid-cols-2 gap-8">
        {/* Customer */}
        <div className="space-y-4">
          <h2 className="text-xs tracking-widest uppercase text-gray-400 pb-2 border-b border-gray-100">Customer</h2>

          <div>
            <label className={labelClass}>Name *</label>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Full name" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <div ref={phoneWrapRef} className="relative">
              <PhoneInput value={customerPhone} onChange={(v) => { setCustomerPhone(v); setShowPhoneDrop(true); }} />
              {showPhoneDrop && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-50 bg-white border border-gray-200 shadow-md max-h-48 overflow-y-auto">
                  {suggestions.map((u) => (
                    <button key={u.id} type="button" onClick={() => fillCustomer(u)}
                      className="w-full text-left px-3 py-2.5 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
                      <p className="text-sm font-light text-gray-800">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.phone}{u.email && ` · ${u.email}`}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <div ref={emailWrapRef} className="relative">
              <input type="text" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className={inputClass} />
              {showEmailDrop && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-50 bg-white border border-gray-200 shadow-md max-h-48 overflow-y-auto">
                  {suggestions.map((u) => (
                    <button key={u.id} type="button" onClick={() => fillCustomer(u)}
                      className="w-full text-left px-3 py-2.5 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
                      <p className="text-sm font-light text-gray-800">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}{u.phone && ` · ${u.phone}`}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <h2 className="text-xs tracking-widest uppercase text-gray-400 pb-2 border-b border-gray-100 pt-2">Delivery Address</h2>
          <div>
            <label className={labelClass}>Governorate</label>
            <select value={address.governorate} onChange={(e) => setAddr("governorate", e.target.value)} className={inputClass}>
              <option value="">Select governorate</option>
              {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Area</label>
            <input value={address.area} onChange={(e) => setAddr("area", e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelClass}>Block</label><input value={address.block} onChange={(e) => setAddr("block", e.target.value)} className={inputClass} /></div>
            <div><label className={labelClass}>Street</label><input value={address.street} onChange={(e) => setAddr("street", e.target.value)} className={inputClass} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className={labelClass}>House</label><input value={address.house} onChange={(e) => setAddr("house", e.target.value)} className={inputClass} /></div>
            <div><label className={labelClass}>Floor</label><input value={address.floor} onChange={(e) => setAddr("floor", e.target.value)} className={inputClass} /></div>
            <div><label className={labelClass}>Apt</label><input value={address.apartment} onChange={(e) => setAddr("apartment", e.target.value)} className={inputClass} /></div>
          </div>
          <div>
            <label className={labelClass}>Address Details</label>
            <textarea value={address.details ?? ""} onChange={(e) => setAddr("details", e.target.value)} rows={2} placeholder="e.g. Near the main mosque, white building..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={inputClass} />
          </div>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <h2 className="text-xs tracking-widest uppercase text-gray-400 pb-2 border-b border-gray-100">Summary</h2>

          <div>
            <label className={labelClass}>Status</label>
            <select value={orderStatus} onChange={(e) => setOrderStatus(e.target.value)} className={inputClass}>
              <option value="processing">Processing</option>
              <option value="cad">CAD</option>
              <option value="shipped">Shipped</option>
              <option value="picture_process">Picture Process</option>
              <option value="delivered">Delivered</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Order Date <span className="normal-case text-gray-300">(leave blank for today)</span></label>
            <input type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Discount</label>
            <select value={discount.type} onChange={(e) => setDiscount({ type: e.target.value, value: "" })} className={inputClass}>
              <option value="none">No discount</option>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed amount (KD)</option>
            </select>
          </div>
          {(discount.type === "percentage" || discount.type === "fixed") && (
            <div>
              <input type="number" min="0" value={discount.value}
                onChange={(e) => setDiscount((d) => ({ ...d, value: e.target.value }))}
                placeholder={discount.type === "percentage" ? "e.g. 10" : "e.g. 5.000"}
                className={inputClass} />
            </div>
          )}

          <div className="bg-gray-50 border border-gray-100 rounded p-4 space-y-2">
            <div className="flex justify-between text-sm font-light">
              <span className="text-gray-400">Subtotal</span>
              <span className="text-gray-800">{fmtKD(subtotal)} KD</span>
            </div>
            {discount.type !== "none" && (
              <div className="flex justify-between text-sm font-light">
                <span className="text-gray-400">Discount</span>
                <span className="text-topbar">-{fmtKD(subtotal - orderTotal())} KD</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-light border-t border-gray-200 pt-2">
              <span className="text-xs tracking-widest uppercase text-gray-400">Total</span>
              <span className="text-gray-800 font-normal">{fmtKD(orderTotal())} KD</span>
            </div>
          </div>

          <div>
            <label className={labelClass}>Payment</label>
            <select value={paymentType} onChange={(e) => setPaymentType(e.target.value)} className={inputClass}>
              <option value="full">Full Payment</option>
              <option value="full_advance">Full Payment Advance</option>
              <option value="down_payment">Down Payment</option>
            </select>
          </div>
          {paymentType === "down_payment" && (
            <div>
              <label className={labelClass}>Down Payment Amount (KD)</label>
              <input
                type="number"
                step="0.001"
                min="0"
                value={downPaymentAmount}
                onChange={(e) => setDownPaymentAmount(e.target.value)}
                placeholder="e.g. 250.000"
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label className={labelClass}>Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((m) => (
                <button key={m.value} type="button" onClick={() => setPaymentMethod(m.value)}
                  className={`py-2.5 text-xs tracking-widest uppercase border transition-colors ${paymentMethod === m.value ? "bg-topbar text-white border-topbar" : "bg-white text-gray-500 border-gray-200 hover:border-topbar"}`}>
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelClass}>Disclaimer (Invoice)</label>
            <textarea
              value={disclaimer}
              onChange={(e) => setDisclaimer(e.target.value)}
              rows={3}
              placeholder="Leave blank to use the default invoice disclaimer."
              className={`${inputClass} resize-none`}
            />
            <p className="mt-1.5 text-xs text-gray-400">
              Overrides the default disclaimer printed on this order's invoice. Leave blank to use the standard disclaimer.
            </p>
          </div>

          <div>
            <label className={labelClass}>Reference Photo</label>
            {referencePhoto ? (
              <div className="relative w-24 h-24 group">
                <img src={mediaUrl(referencePhoto)} alt="Reference" className="w-24 h-24 object-cover rounded border border-gray-200" />
                <button
                  type="button"
                  onClick={() => setReferencePhoto(null)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity leading-none"
                >
                  ×
                </button>
              </div>
            ) : (
              <label className={`inline-flex items-center gap-2 cursor-pointer border border-dashed border-gray-300 px-4 py-2.5 text-xs text-gray-400 hover:border-topbar hover:text-topbar transition-colors ${refPhotoUploading ? "opacity-50 pointer-events-none" : ""}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                {refPhotoUploading ? "Uploading..." : "Upload photo"}
                <input type="file" accept="image/*" className="hidden" onChange={handleRefPhotoUpload} disabled={refPhotoUploading} />
              </label>
            )}
          </div>

          {error && <p className="text-sm text-red-500 bg-red-50 px-4 py-3">{error}</p>}

          <button onClick={handleSubmit} disabled={saving}
            className="w-full bg-topbar text-white text-xs tracking-[0.2em] uppercase py-3.5 hover:opacity-90 transition-opacity disabled:opacity-50">
            {saving ? "Creating..." : "Create Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
