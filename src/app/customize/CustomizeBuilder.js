"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { mediaUrl } from "@/lib/media";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import enamelColors from "@/images/enamel-colors.png";


const ENAMEL_GROUPS = [
  { group: "LA", colors: [
    { code: "LA001", hex: "#f0eeeb" },
    { code: "LA002", hex: "#1a1a1a" },
    { code: "LA003", hex: "#e0dedd" },
    { code: "LA004", hex: "#909090" },
    { code: "LA005", hex: "#a81828" },
    { code: "LA006", hex: "#cc2020" },
    { code: "LA007", hex: "#c84828" },
    { code: "LA008", hex: "#e878a0" },
    { code: "LA009", hex: "#e07818" },
    { code: "LA010", hex: "#e8c018" },
    { code: "LA011", hex: "#40a828" },
    { code: "LA012", hex: "#607030" },
    { code: "LA013", hex: "#187858" },
    { code: "LA014", hex: "#186858" },
    { code: "LA015", hex: "#88c0d8" },
    { code: "LA016", hex: "#18a8b0" },
    { code: "LA017", hex: "#2848b8" },
    { code: "LA018", hex: "#703818" },
  ]},
  { group: "LO", colors: [
    { code: "LO001", hex: "#f2f0ed" },
    { code: "LO002", hex: "#f8f6f3" },
    { code: "LO003", hex: "#1a1a1a" },
    { code: "LO004", hex: "#e8c018" },
    { code: "LO005", hex: "#e07818" },
    { code: "LO006", hex: "#cc2020" },
    { code: "LO007", hex: "#38a828" },
    { code: "LO008", hex: "#186040" },
    { code: "LO009", hex: "#189090" },
    { code: "LO010", hex: "#2848b8" },
    { code: "LO011", hex: "#c0c0c0" },
  ]},
  { group: "LH", colors: [
    { code: "LH001", hex: "#c8c8c8" },
    { code: "LH002", hex: "#f2f0ed" },
    { code: "LH003", hex: "#d4a018" },
    { code: "LH004", hex: "#e07030" },
    { code: "LH005", hex: "#cc2020" },
    { code: "LH006", hex: "#901520" },
    { code: "LH007", hex: "#a8c8e8" },
    { code: "LH008", hex: "#2858c0" },
    { code: "LH009", hex: "#1a3080" },
    { code: "LH010", hex: "#0e1838" },
    { code: "LH011", hex: "#189090" },
    { code: "LH012", hex: "#289030" },
    { code: "LH013", hex: "#c81870" },
    { code: "LH014", hex: "#5a1880" },
    { code: "LH015", hex: "#909090" },
    { code: "LH016", hex: "#6a3818" },
    { code: "LH017", hex: "#2a1808" },
    { code: "LH018", hex: "#1a1a1a" },
  ]},
  { group: "LP", colors: [
    { code: "LP001", hex: "#f0eeea" },
    { code: "LP002", hex: "#b8b8b8" },
    { code: "LP003", hex: "#e8a0b0" },
    { code: "LP004", hex: "#c89848" },
    { code: "LP005", hex: "#a02828" },
    { code: "LP006", hex: "#784028" },
    { code: "LP007", hex: "#1a1a1a" },
    { code: "LP008", hex: "#4a2010" },
    { code: "LP009", hex: "#202020" },
  ]},
  { group: "LX", colors: [
    { code: "LX001", hex: "#f2f0ed" },
    { code: "LX002", hex: "#e8c018" },
    { code: "LX003", hex: "#18a8b8" },
    { code: "LX004", hex: "#28a828" },
  ]},
  { group: "LE", colors: [
    { code: "LE001", hex: "#4a1068" },
    { code: "LE002", hex: "#781018" },
    { code: "LE003", hex: "#d01878" },
    { code: "LE004", hex: "#0e5048" },
    { code: "LE005", hex: "#107868" },
    { code: "LE006", hex: "#c83018" },
  ]},
  { group: "LN", colors: [
    { code: "LN001", hex: "#d8e008" },
    { code: "LN002", hex: "#e85008" },
    { code: "LN003", hex: "#e00898" },
    { code: "LN004", hex: "#18e008" },
  ]},
  { group: "LS", colors: [
    { code: "LS001", hex: "#a8c0d0" },
    { code: "LS002", hex: "#e8b8c0" },
    { code: "LS003", hex: "#c09028" },
    { code: "LS004", hex: "#908858" },
    { code: "LS005", hex: "#e8e5e0" },
    { code: "LS006", hex: "#e8d8b0" },
  ]},
  { group: "LV", colors: [
    { code: "LV001", hex: "#d81878" },
    { code: "LV002", hex: "#e05808" },
    { code: "LV003", hex: "#d8b808" },
    { code: "LV004", hex: "#708020" },
    { code: "LV005", hex: "#08b0c0" },
    { code: "LV006", hex: "#8868c8" },
  ]},
];

function Chevron({ open }) {
  return (
    <svg
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      className={`w-4 h-4 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function AccordionSection({ id, open, onToggle, title, required, preview, children, initiallyOpen = false }) {
  const contentRef = useRef(null);
  const isFirst    = useRef(true);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    gsap.set(el, { height: initiallyOpen ? "auto" : 0, opacity: initiallyOpen ? 1 : 0 });
  }, []);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    if (isFirst.current) { isFirst.current = false; return; }

    if (open) {
      gsap.to(el, {
        height: "auto",
        opacity: 1,
        duration: 0.45,
        ease: "power3.out",
      });
      const items = el.querySelectorAll("[data-item]");
      if (items.length) {
        gsap.fromTo(items,
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: "power2.out", delay: 0.1 }
        );
      }
    } else {
      gsap.to(el, {
        height: 0,
        opacity: 0,
        duration: 0.35,
        ease: "power3.in",
      });
    }
  }, [open]);

  return (
    <div className="bg-white">
      <button
        type="button"
        onClick={() => onToggle(id)}
        className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-gray-50 transition-colors"
      >
        <span className="font-semibold text-[13px] tracking-wider uppercase">
          {title}{required && <span className="text-red-500 ml-1">*</span>}
        </span>
        <span className="flex items-center gap-3">
          {!open && preview && (
            <span className="text-xs text-gray-400 max-w-35 truncate">{preview}</span>
          )}
          <Chevron open={open} />
        </span>
      </button>

      <div ref={contentRef} className="overflow-hidden">
        <div className="px-4 pb-4 pt-1">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function CustomizeBuilder() {
  const [chains, setChains]               = useState([]);
  const [charms, setCharms]               = useState([]);
  const [selectedChain, setSelectedChain] = useState(null);
  const [selectedCharm, setSelectedCharm] = useState(null);
  const [selectedGoldColor, setSelectedGoldColor] = useState("Yellow Gold");
  const [selectedColor, setSelectedColor] = useState("LA001");
  const [lettersLang, setLettersLang]     = useState("English");
  const [lettersText, setLettersText]     = useState("");
  const [referencePhoto, setReferencePhoto] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [cartAdded, setCartAdded]         = useState(false);
  const [openSection, setOpenSection]     = useState("chain");
  const [mounted, setMounted]             = useState(false);
  const [chartOpen, setChartOpen]         = useState(false);

  const [slots, setSlots] = useState({ a: null, b: null, active: "a" });

  const { addItem } = useCart();
  const { fmt }     = useCurrency();

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 30);
    fetch(`/api/products?customizeType=embedded_beads`)
      .then((r) => r.json())
      .then((data) => { setChains(data); if (data.length > 0) setSelectedChain(data[0]); });
    fetch(`/api/products?customizeType=charm`)
      .then((r) => r.json())
      .then((data) => { setCharms(data); });
    return () => clearTimeout(t);
  }, []);

  const previewImage = selectedChain?.images?.[0] ? mediaUrl(selectedChain.images[0]) : null;
  useEffect(() => {
    if (!previewImage) return;
    setSlots((prev) => {
      if (prev[prev.active] === previewImage) return prev;
      const next = prev.active === "a" ? "b" : "a";
      return { ...prev, [next]: previewImage, active: next };
    });
  }, [previewImage]);

  const total = (parseFloat(selectedChain?.price) || 0) + (parseFloat(selectedCharm?.price) || 0);
  const showEnamel = !!(selectedCharm?.isEnameled || selectedChain?.isEnameled);
  const showPhoto  = !!(selectedCharm?.requiresPhoto || selectedChain?.requiresPhoto);

  function toggleSection(id) {
    setOpenSection((prev) => (prev === id ? null : id));
  }

  function pickChain(chain) {
    setSelectedChain(chain);
    setTimeout(() => setOpenSection("charm"), 250);
  }

  function pickCharm(charm) {
    setSelectedCharm(charm);
    setTimeout(() => setOpenSection("gold"), 250);
  }

  function pickGoldColor(color) {
    setSelectedGoldColor(color);
    setTimeout(() => setOpenSection(showEnamel ? "enamel" : "personal"), 250);
  }

  function pickColor(label) {
    setSelectedColor(label);
    setTimeout(() => setOpenSection("personal"), 250);
  }

  async function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoUploading(true);
    const form = new FormData();
    form.append("files", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    if (res.ok) {
      const { urls } = await res.json();
      if (urls?.[0]) setReferencePhoto(urls[0]);
    }
    setPhotoUploading(false);
    e.target.value = "";
  }

  const handleAddToCart = () => {
    const name   = `Custom Necklace - ${selectedChain?.name ?? ""} + ${selectedCharm?.name ?? ""}`;
    const addons = {
      "Embedded Beads": selectedChain?.name ?? "",
      Charm: selectedCharm?.name ?? "",
      "Gold Color": selectedGoldColor,
      ...(showEnamel ? { "Enamel Color": selectedColor } : {}),
      Letters: lettersText ? `${lettersText} (${lettersLang})` : lettersLang,
      ...(showPhoto && referencePhoto ? { "Reference Photo": referencePhoto } : {}),
    };
    addItem(
      { id: `custom-${selectedChain?.id}-${selectedCharm?.id}`, name, price: total, currency: "KD", images: selectedChain?.images ?? [] },
      1, {}, addons, false, ""
    );
    setCartAdded(true);
    setTimeout(() => setCartAdded(false), 2000);
  };

  const config = [
    { label: "Embedded Beads", value: selectedChain?.name ?? "-" },
    { label: "Charm",          value: selectedCharm?.name ?? "-" },
    { label: "Gold Color",     value: selectedGoldColor },
    ...(showEnamel ? [{ label: "Enamel Color", value: selectedColor }] : []),
    { label: "Letters", value: lettersText ? `${lettersText} (${lettersLang})` : lettersLang },
    ...(showPhoto && referencePhoto ? [{ label: "Reference Photo", value: "Uploaded" }] : []),
  ];

  return (
    <div className="flex h-[calc(100dvh-108px)] font-sans">

      {/* Left panel */}
      <div
        className={`w-105 shrink-0 overflow-y-auto bg-[#f3f3f1] pt-3 space-y-0.5
          transition-all duration-700 ease-out
          ${mounted ? "translate-x-0 opacity-100" : "-translate-x-8 opacity-0"}`}
      >
        {/* Price */}
        <div className="px-5 py-3 bg-[#f3f3f1]">
          <p className="text-2xl font-bold text-black">{fmt(total)}</p>
          <p className="text-sm text-gray-400 mt-0.5">Category: Necklaces</p>
        </div>

        {/* Chain */}
        <AccordionSection
          id="chain" open={openSection === "chain"} onToggle={toggleSection}
          title="Embedded Beads" required preview={selectedChain?.name} initiallyOpen
        >
          <div className="space-y-1.5">
            {chains.map((p) => (
              <button
                key={p.id}
                data-item
                type="button"
                onClick={() => pickChain(p)}
                className={`w-full flex items-center gap-3 p-2.5 text-left transition-colors duration-200 ${
                  selectedChain?.id === p.id ? "bg-gray-100" : "hover:bg-gray-50"
                }`}
              >
                <div className="w-14 h-14 shrink-0 overflow-hidden bg-gray-50">
                  {p.images?.[0]
                    ? <Image src={mediaUrl(p.images[0])} alt={p.name} width={56} height={56} className="w-full h-full object-cover" />
                    : <div className="w-full h-full bg-gray-100" />}
                </div>
                <span className="flex-1 text-sm font-medium leading-snug">{p.name}</span>
                <span className="text-sm text-gray-400 shrink-0">{fmt(parseFloat(p.price))}</span>
              </button>
            ))}
          </div>
        </AccordionSection>

        {/* Charm */}
        <AccordionSection
          id="charm" open={openSection === "charm"} onToggle={toggleSection}
          title="Charm" required preview={selectedCharm?.name}
        >
          <div className="space-y-1.5">
            {charms.map((c) => (
              <button
                key={c.id}
                data-item
                type="button"
                onClick={() => pickCharm(c)}
                className={`w-full flex items-center gap-3 p-2.5 text-left transition-colors duration-200 ${
                  selectedCharm?.id === c.id ? "bg-gray-100" : "hover:bg-gray-50"
                }`}
              >
                <div className="w-14 h-14 shrink-0 overflow-hidden bg-gray-50">
                  {c.images?.[0]
                    ? <Image src={mediaUrl(c.images[0])} alt={c.name} width={56} height={56} className="w-full h-full object-cover" />
                    : <div className="w-full h-full bg-gray-100" />}
                </div>
                <span className="flex-1 text-sm font-medium">{c.name}</span>
                <span className="text-sm text-gray-400 shrink-0">{fmt(parseFloat(c.price))}</span>
              </button>
            ))}
          </div>
        </AccordionSection>

        {/* Gold Color */}
        <AccordionSection
          id="gold" open={openSection === "gold"} onToggle={toggleSection}
          title="Gold Color" required preview={selectedGoldColor}
        >
          <div className="flex gap-4" data-item>
            {[
              { label: "Yellow Gold", hex: "#D4A843" },
              { label: "White Gold",  hex: "#D8D8D8" },
              { label: "Rose Gold",   hex: "#D4866A" },
            ].map(({ label, hex }) => (
              <button
                key={label}
                type="button"
                onClick={() => pickGoldColor(label)}
                className="flex flex-col items-center gap-1.5 group"
              >
                <span
                  className={`w-8 h-8 rounded-full border-2 transition-all duration-200 block ${
                    selectedGoldColor === label ? "border-black scale-125" : "border-transparent hover:border-gray-300 hover:scale-110"
                  }`}
                  style={{ backgroundColor: hex }}
                />
                <span className={`text-[11px] leading-none font-medium ${selectedGoldColor === label ? "text-black" : "text-gray-500"}`}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </AccordionSection>

        {/* Enamel */}
        {showEnamel && <AccordionSection
          id="enamel" open={openSection === "enamel"} onToggle={toggleSection}
          title="Enamel Color" preview={selectedColor}
        >
          <button
            type="button"
            data-item
            onClick={() => setChartOpen(true)}
            className="mb-3 text-xs tracking-widest uppercase text-gray-500 hover:text-black transition-colors underline underline-offset-2"
          >
            View Chart
          </button>
          <div className="flex flex-wrap gap-x-2 gap-y-3" data-item>
            {ENAMEL_GROUPS.flatMap(({ colors }) => colors).map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => pickColor(c.code)}
                className="flex flex-col items-center gap-1 group"
              >
                <span
                  className={`w-7 h-7 rounded-full border-2 transition-all duration-200 block ${
                    selectedColor === c.code ? "border-black scale-125" : "border-transparent hover:border-gray-300 hover:scale-110"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
                <span className={`text-[10px] leading-none font-medium ${selectedColor === c.code ? "text-black" : "text-gray-600"}`}>{c.code}</span>
              </button>
            ))}
          </div>
        </AccordionSection>}

        {/* Letters */}
        <AccordionSection
          id="personal" open={openSection === "personal"} onToggle={toggleSection}
          title="Make it Personal" preview={lettersText || lettersLang}
        >
          <div className="space-y-3" data-item>
            <div className="flex overflow-hidden w-fit bg-gray-100">
              {["Arabic", "English"].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLettersLang(lang)}
                  className={`px-6 py-2 text-sm font-medium transition-colors duration-200 ${
                    lettersLang === lang ? "bg-black text-white" : "text-gray-500 hover:text-black hover:bg-gray-200"
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={lettersText}
              onChange={(e) => setLettersText(e.target.value)}
              onBlur={() => { if (lettersText.trim()) setTimeout(() => setOpenSection("photo"), 250); }}
              maxLength={20}
              placeholder="Type your letters here..."
              className="w-full border-0 bg-gray-100 px-4 py-2.5 text-sm outline-none"
            />
          </div>
        </AccordionSection>

        {/* Reference photo */}
        {showPhoto && <AccordionSection
          id="photo" open={openSection === "photo"} onToggle={toggleSection}
          title="Upload a Personal Photo" preview={referencePhoto ? "Photo uploaded" : undefined}
        >
          <div data-item className="space-y-3">
            {referencePhoto ? (
              <div className="relative w-24 h-24 group">
                <img
                  src={mediaUrl(referencePhoto)}
                  alt="Reference"
                  className="w-24 h-24 object-cover rounded border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setReferencePhoto(null)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity leading-none"
                >
                  x
                </button>
              </div>
            ) : (
              <label className={`inline-flex items-center gap-2 cursor-pointer border border-dashed border-gray-300 px-4 py-2.5 text-xs text-gray-400 hover:border-topbar hover:text-topbar transition-colors ${photoUploading ? "opacity-50 pointer-events-none" : ""}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                {photoUploading ? "Uploading..." : "Upload photo"}
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={photoUploading} />
              </label>
            )}
            <p className="text-xs text-gray-400 leading-relaxed">
              If you don&apos;t have a photo ready, you have 4 weeks to email or WhatsApp us your photo.
            </p>
          </div>
        </AccordionSection>}

        {/* Config summary */}
        <div className="bg-white px-4 py-4">
          <h3 className="font-semibold text-[13px] tracking-wider uppercase mb-3 text-center">Your Configuration</h3>
          <div className="space-y-1 text-sm text-center text-gray-600">
            {config.map(({ label, value }) => (
              <p key={label}>
                <span className="font-semibold text-black">{label}:</span>{" "}
                <span>{value}</span>
              </p>
            ))}
          </div>
        </div>

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          className="w-full bg-topbar text-white py-4 text-sm font-semibold flex items-center justify-between px-6 hover:bg-topbar/90 transition-colors"
        >
          <span>{cartAdded ? "Added" : "Add to cart"}</span>
          <span>{fmt(total)}</span>
        </button>
      </div>

      {/* Enamel chart modal */}
      {chartOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/70 overflow-y-auto" onClick={() => setChartOpen(false)}>
          <div className="relative max-w-2xl w-full my-8" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setChartOpen(false)}
              className="absolute -top-3 -right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center text-topbar hover:bg-gray-100 transition-colors z-10 text-sm font-light"
            >
              x
            </button>
            <Image src={enamelColors} alt="Enamel Colors" className="w-full h-auto rounded" />
          </div>
        </div>
      )}

      {/* Right panel */}
      <div
        className={`flex-1 relative flex flex-col items-center justify-center gap-6 p-10 bg-topbar
          transition-all duration-700 delay-200 ease-out
          ${mounted ? "opacity-100 scale-100" : "opacity-0 scale-[0.98]"}`}
      >
        <div className="w-full max-w-md aspect-square relative overflow-hidden shadow-lg bg-white/5">
          {["a", "b"].map((slot) => (
            <div
              key={slot}
              className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                slots.active === slot ? "opacity-100" : "opacity-0"
              }`}
            >
              {slots[slot] && (
                <Image src={slots[slot]} alt="" fill className="object-contain p-8" sizes="480px" />
              )}
            </div>
          ))}
          {!slots.a && !slots.b && (
            <div className="w-full h-full flex items-center justify-center text-white/30 text-sm tracking-widest uppercase">
              Select a chain
            </div>
          )}
        </div>

        <div className="text-center relative">
          <p className="font-serif text-2xl text-white">{selectedChain?.name ?? "-"}</p>
          <p className="font-sans text-sm text-white/80 mt-1 tracking-widest uppercase">
            {selectedCharm?.name} Charm &nbsp;·&nbsp; {selectedGoldColor} &nbsp;·&nbsp; {selectedColor} Enamel
          </p>
          <p className="text-2xl font-bold text-white mt-3">{fmt(total)}</p>
        </div>
      </div>
    </div>
  );
}
