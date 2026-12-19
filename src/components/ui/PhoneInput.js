"use client";

import { useState, useRef, useEffect } from "react";

const CODES = [
  { code: "965", iso: "kw", name: "Kuwait" },
  { code: "971", iso: "ae", name: "UAE" },
  { code: "966", iso: "sa", name: "Saudi Arabia" },
  { code: "973", iso: "bh", name: "Bahrain" },
  { code: "974", iso: "qa", name: "Qatar" },
  { code: "968", iso: "om", name: "Oman" },
  { code: "962", iso: "jo", name: "Jordan" },
  { code: "961", iso: "lb", name: "Lebanon" },
  { code: "20",  iso: "eg", name: "Egypt" },
  { code: "1",   iso: "us", name: "USA / Canada" },
  { code: "44",  iso: "gb", name: "UK" },
  { code: "33",  iso: "fr", name: "France" },
  { code: "49",  iso: "de", name: "Germany" },
  { code: "39",  iso: "it", name: "Italy" },
  { code: "34",  iso: "es", name: "Spain" },
  { code: "90",  iso: "tr", name: "Turkey" },
  { code: "91",  iso: "in", name: "India" },
  { code: "61",  iso: "au", name: "Australia" },
  { code: "81",  iso: "jp", name: "Japan" },
  { code: "82",  iso: "kr", name: "South Korea" },
];

function Flag({ iso }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`https://flagcdn.com/20x15/${iso}.png`} width={20} height={15} alt="" className="shrink-0" />
  );
}

export default function PhoneInput({ value, onChange, required }) {
  const [selected, setSelected] = useState(CODES[0]);
  const [number, setNumber] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (value && value.startsWith("+")) {
      const stripped = value.replace(/\s/g, "");
      const match = CODES.find((c) => stripped.startsWith(`+${c.code}`));
      if (match) {
        setSelected(match);
        setNumber(stripped.slice(match.code.length + 1));
      }
    } else if (!value) {
      setNumber("");
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    function close(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  function pick(c) {
    setSelected(c);
    setOpen(false);
    onChange(number.trim() ? `+${c.code} ${number.trim()}` : "");
  }

  function handleNumber(n) {
    setNumber(n);
    onChange(n.trim() ? `+${selected.code} ${n.trim()}` : "");
  }

  const field = "border border-gray-200 px-3 py-2.5 text-sm font-light text-gray-800 outline-none focus:border-topbar transition-colors bg-white";

  return (
    <div className="flex gap-2" ref={ref}>
      <div className="relative shrink-0">
        <button type="button" onClick={() => setOpen((v) => !v)} className={`flex items-center gap-2 ${field}`}>
          <Flag iso={selected.iso} />
          <span>+{selected.code}</span>
          <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {open && (
          <div className="absolute top-full left-0 z-50 mt-1 bg-white border border-gray-200 shadow-lg w-60 max-h-64 overflow-y-auto">
            {CODES.map((c) => (
              <button
                key={c.iso}
                type="button"
                onClick={() => pick(c)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-light text-left hover:bg-gray-50 transition-colors ${selected.iso === c.iso ? "text-topbar" : "text-gray-800"}`}
              >
                <Flag iso={c.iso} />
                <span className="text-gray-400 w-9 shrink-0">+{c.code}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <input
        type="tel"
        value={number}
        onChange={(e) => handleNumber(e.target.value)}
        required={required}
        placeholder="9999 9999"
        className={`flex-1 min-w-0 ${field}`}
      />
    </div>
  );
}
