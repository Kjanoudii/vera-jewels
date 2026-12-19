"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PhoneInput from "@/components/ui/PhoneInput";
import { GCC_COUNTRIES, GCC_CODES, OTHER_COUNTRIES, ADDRESS_LAYOUT, NON_GCC_LAYOUT, REQUIRED_FIELDS, parseProfileAddress } from "@/lib/gccAddress";

function AddressField({ field, value, onChange, inputClass }) {
  if (field.type === "select") {
    return (
      <div>
        <label className="block text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1">{field.label.replace(" *", "")}</label>
        <select value={value ?? ""} onChange={(e) => onChange(field.key, e.target.value)} className={inputClass}>
          <option value="">Select...</option>
          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    );
  }
  if (field.type === "textarea") {
    return (
      <div>
        <label className="block text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1">{field.label}</label>
        <textarea value={value ?? ""} onChange={(e) => onChange(field.key, e.target.value)} rows={2} placeholder="Building name, nearby landmark..." className={`${inputClass} resize-none`} />
      </div>
    );
  }
  return (
    <div>
      <label className="block text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1">{field.label.replace(" *", "")}</label>
      <input value={value ?? ""} onChange={(e) => onChange(field.key, e.target.value)} className={inputClass} />
    </div>
  );
}

export default function ProfileDetails({ user }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const userCountry = user.country || "KW";
  const [data, setData] = useState({
    name: user.name || "",
    phone: user.phone || "",
    birthday: user.birthday ? new Date(user.birthday).toISOString().slice(0, 10) : "",
    country: userCountry,
    addr: parseProfileAddress(user),
  });

  const inputClass = "w-full border border-gray-200 px-3 py-2 text-sm font-light text-gray-800 outline-none focus:border-topbar transition-colors bg-white";
  const labelClass = "block text-[10px] tracking-[0.2em] uppercase text-gray-400 mb-1";

  const layout = GCC_CODES.has(data.country) ? ADDRESS_LAYOUT[data.country] : NON_GCC_LAYOUT;

  function setAddr(key, value) {
    setData((p) => ({ ...p, addr: { ...p.addr, [key]: value } }));
  }

  function handleCountryChange(newCode) {
    setData((p) => ({ ...p, country: newCode, addr: {} }));
  }

  async function handleSave() {
    setSaving(true);
    setError("");

    let body;
    if (data.country === "KW") {
      body = {
        name: data.name,
        phone: data.phone,
        birthday: data.birthday,
        country: "KW",
        governorate: data.addr.governorate ?? null,
        area: data.addr.area ?? null,
        block: data.addr.block ?? null,
        street: data.addr.street ?? null,
        house: data.addr.house ?? null,
        floor: data.addr.floor ?? null,
        apartment: data.addr.apartment ?? null,
        addressDetails: data.addr.details ?? null,
      };
    } else {
      body = {
        name: data.name,
        phone: data.phone,
        birthday: data.birthday,
        country: data.country,
        governorate: null,
        area: null,
        block: null,
        street: null,
        house: null,
        floor: null,
        apartment: null,
        addressDetails: JSON.stringify(data.addr),
      };
    }

    const res = await fetch("/api/me", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    if (!res.ok) { setError("Failed to save. Please try again."); return; }
    setEditing(false);
    router.refresh();
  }

  return (
    <div className="border border-border-soft p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[10px] tracking-[0.3em] uppercase text-text-muted">Account Details</h2>
        {!editing && (
          <button onClick={() => setEditing(true)} className="text-xs text-topbar hover:underline">Edit</button>
        )}
      </div>
      <div className="h-px bg-border-soft" />

      {error && <p className="text-red-500 text-xs">{error}</p>}

      {editing ? (
        <div className="space-y-4">
          {/* Personal */}
          <div>
            <label className={labelClass}>Full Name</label>
            <input value={data.name} onChange={(e) => setData((p) => ({ ...p, name: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Date of Birth</label>
            <input type="date" value={data.birthday} onChange={(e) => setData((p) => ({ ...p, birthday: e.target.value }))} className={inputClass} />
            {!user.birthday && (
              <p className="text-[11px] text-gray-400 mt-1">Add your birthday and receive a 5% voucher as our gift to you</p>
            )}
          </div>
          <div>
            <label className={labelClass}>Phone Number</label>
            <PhoneInput value={data.phone} onChange={(val) => setData((p) => ({ ...p, phone: val }))} />
          </div>

          {/* Address */}
          <p className="text-[10px] tracking-[0.2em] uppercase text-gray-400 pt-2 border-t border-gray-100">Address</p>

          <div>
            <label className={labelClass}>Country</label>
            <select value={data.country} onChange={(e) => handleCountryChange(e.target.value)} className={inputClass}>
              <optgroup label="GCC">
                {GCC_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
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
              return (
                <AddressField
                  key={rowIdx}
                  field={row[0]}
                  value={data.addr[row[0].key]}
                  onChange={setAddr}
                  inputClass={inputClass}
                />
              );
            }
            const gridClass = row.length === 3 ? "grid grid-cols-3 gap-3" : "grid grid-cols-2 gap-3";
            return (
              <div key={rowIdx} className={gridClass}>
                {row.map((field) => (
                  <AddressField
                    key={field.key}
                    field={field}
                    value={data.addr[field.key]}
                    onChange={setAddr}
                    inputClass={inputClass}
                  />
                ))}
              </div>
            );
          })}

          <div className="flex gap-3 pt-1">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-topbar text-white text-xs tracking-[0.2em] uppercase px-5 py-2 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => { setEditing(false); setError(""); }}
              className="text-xs text-gray-400 hover:text-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <p className={labelClass}>Full Name</p>
            <p className="text-sm font-light text-primary">{data.name}</p>
          </div>
          <div>
            <p className={labelClass}>Email</p>
            <p className="text-sm font-light text-text-muted">{user.email}</p>
          </div>
          <div>
            <p className={labelClass}>Date of Birth</p>
            {data.birthday ? (
              <p className="text-sm font-light text-text-muted">
                {new Date(data.birthday).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="text-left group"
              >
                <p className="text-sm font-light text-topbar underline underline-offset-2">Add your birthday</p>
                <p className="text-[11px] text-gray-400 mt-0.5 group-hover:text-gray-600 transition-colors">
                  Get a 5% birthday voucher as our gift to you
                </p>
              </button>
            )}
          </div>
          <div>
            <p className={labelClass}>Phone Number</p>
            <p className="text-sm font-light text-text-muted">{data.phone || "-"}</p>
          </div>

          <div className="pt-2 border-t border-gray-100 space-y-2">
            <p className={labelClass}>Address</p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm font-light text-text-muted">
              {layout.flat().filter((f) => f.type !== "textarea").map((field) => {
                const val = data.addr[field.key];
                if (!val) return null;
                return (
                  <div key={field.key}>
                    <span className="text-[10px] tracking-wider uppercase text-gray-300 block">
                      {field.label.replace(" *", "")}
                    </span>
                    {val}
                  </div>
                );
              })}
            </div>
            {data.addr.details && (
              <div className="text-sm font-light text-text-muted">
                <span className="text-[10px] tracking-wider uppercase text-gray-300 block">Address Details</span>
                {data.addr.details}
              </div>
            )}
            {layout.flat().every((f) => !data.addr[f.key]) && (
              <p className="text-sm font-light text-text-muted">-</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
