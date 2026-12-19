"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { mediaUrl } from "@/lib/media";
import ProductCard from "@/components/cards/ProductCard";
import NewsletterSection from "@/components/sections/NewsletterSection";
import InstagramSection from "@/components/sections/InstagramSection";
import ringSizeChart from "@/images/ring-size-chart.jpg";
import enamelColors from "@/images/enamel-colors.png";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";

export default function ProductDetail({ product, related }) {
  const normalizeChoice = (c) => typeof c === "string" ? { label: c, sku: "", price: "", image: "" } : c;

  const isNewVariantFormat = !Array.isArray(product.variants) && Array.isArray(product.variants?.groups);

  const variantGroups = isNewVariantFormat
    ? (product.variants.groups || []).map((g) => ({
        name: g.name,
        choices: g.options.map((opt) => ({ label: opt, sku: "", price: "", image: "" })),
      }))
    : (Array.isArray(product.variants) && product.variants.length && typeof product.variants[0] === "object"
        ? product.variants
        : []);

  const addonGroups = Array.isArray(product.addons) ? product.addons : [];
  const selectAddonGroups = addonGroups.filter((g) => g.type === "select");
  const textAddonGroups = addonGroups.filter((g) => g.type === "text");
  const radioAddonGroups = addonGroups.filter((g) => g.type === "radio");
  const productPickerGroups = addonGroups.filter((g) => g.type === "product_picker");
  const photoUploadGroups = addonGroups.filter((g) => g.type === "photo_upload");

  const variantImages = [
    ...new Set(
      variantGroups.flatMap((g) => g.choices.map(normalizeChoice).map((c) => c.image).filter(Boolean))
    ),
  ];
  const allThumbnails = [...new Set([...(product.images || []), ...variantImages.filter((img) => !product.images?.includes(img))])];

  const [activeImage, setActiveImage] = useState(product.images?.[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState(() =>
    Object.fromEntries(variantGroups.map((v) => [v.name, normalizeChoice(v.choices[0])?.label ?? ""]))
  );
  const [selectedAddons, setSelectedAddons] = useState(() =>
    Object.fromEntries(selectAddonGroups.map((g) => [g.name, null]))
  );
  const [selectedRadios, setSelectedRadios] = useState(() =>
    Object.fromEntries(radioAddonGroups.map((g) => [g.name, g.options[0]?.label ?? ""]))
  );
  const [radioSubValues, setRadioSubValues] = useState(() =>
    Object.fromEntries(radioAddonGroups.map((g) => [g.name, ""]))
  );
  const [textAddonValues, setTextAddonValues] = useState(() =>
    Object.fromEntries(textAddonGroups.map((g) => [g.name, ""]))
  );
  const [pickerProducts, setPickerProducts] = useState({});
  const [selectedPickers, setSelectedPickers] = useState(() =>
    Object.fromEntries(productPickerGroups.map((g) => [g.name, ""]))
  );
  const [openDropdown, setOpenDropdown] = useState(null);
  const [photoUploadUrls, setPhotoUploadUrls] = useState(() =>
    Object.fromEntries(photoUploadGroups.map((g) => [g.name, null]))
  );
  const [photoUploading, setPhotoUploading] = useState(() =>
    Object.fromEntries(photoUploadGroups.map((g) => [g.name, false]))
  );

  useEffect(() => {
    const slugs = [...new Set(productPickerGroups.map((g) => g.categorySlug).filter(Boolean))];
    slugs.forEach((slug) => {
      fetch(`/api/products?categorySlug=${encodeURIComponent(slug)}`)
        .then((r) => r.json())
        .then((data) => setPickerProducts((prev) => ({ ...prev, [slug]: data })));
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const isEmbeddedBead = product.categorySlug === "embedded-beads-chains";
  const [doubleWrap, setDoubleWrap] = useState(false);
  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const [zoomed, setZoomed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => { setImageLoaded(false); }, [activeImage]);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [showEnamelChart, setShowEnamelChart] = useState(false);
  const { addItem } = useCart();
  const { fmt } = useCurrency();
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  const activeCombination = isNewVariantFormat
    ? (product.variants.combinations || []).find((c) =>
        Object.entries(c.attrs || {}).every(([k, v]) => selectedVariants[k] === v)
      ) ?? null
    : null;

  const activeVariantChoice = !isNewVariantFormat
    ? variantGroups.reduce((found, g) => {
        if (found) return found;
        const sel = selectedVariants[g.name];
        const choice = g.choices.map(normalizeChoice).find((c) => c.label === sel);
        return choice?.price || choice?.image ? choice : null;
      }, null)
    : null;

  const activeAddon = selectAddonGroups.reduce((found, g) => {
    if (found) return found;
    const sel = selectedAddons[g.name];
    return sel !== null ? g.options.find((o) => o.label === sel) ?? null : null;
  }, null);

  const basePrice = activeAddon
    ? parseFloat(activeAddon.price)
    : activeCombination?.price != null
    ? parseFloat(activeCombination.price)
    : activeVariantChoice?.price
    ? parseFloat(activeVariantChoice.price)
    : product.price;

  const textAddonCost = textAddonGroups.reduce((sum, g) => {
    const val = textAddonValues[g.name] ?? "";
    const ppc = parseFloat(g.pricePerChar) || 0;
    return sum + val.length * ppc;
  }, 0);

  const finalPrice = basePrice + textAddonCost + (doubleWrap ? 10 : 0);
  const hasTextInput = textAddonGroups.some((g) => (textAddonValues[g.name] ?? "").length > 0);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <>
      <main>

        <section className="padding py-10 grid grid-cols-1 lg:grid-cols-2 min-h-[90vh]">

          {/* Gallery */}
          <div
            className={`relative min-h-[60vh] overflow-hidden ${product.categorySlug === "gift-voucher" ? "bg-white" : "bg-[#f5f1eb]"} ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
            onClick={() => setZoomed((z) => !z)}
            onMouseMove={handleMouseMove}
          >
            {activeImage && !imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                <svg className="w-10 h-10 animate-spin text-topbar" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                  <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
            )}
            {activeImage ? (
              <Image
                src={mediaUrl(activeImage)}
                alt={product.name}
                fill
                quality={90}
                className={`${product.categorySlug === "gift-voucher" ? "object-contain" : "object-cover"} transition-transform duration-200`}
                style={{
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: zoomed ? "scale(2.5)" : "scale(1)",
                }}
                sizes="50vw"
                priority
                onLoad={() => setImageLoaded(true)}
              />
            ) : (
              <div className="w-full h-full bg-[#ede9e3] flex items-center justify-center">
                <svg className="w-16 h-16 text-[#c5b8a8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
            {allThumbnails.length > 1 && (
              <div className="absolute bottom-4 left-4 flex gap-2" onClick={(e) => e.stopPropagation()}>
                {allThumbnails.map((img) => (
                  <button
                    key={img}
                    onClick={() => setActiveImage(img)}
                    className={`relative w-16 h-16 overflow-hidden shrink-0 border-2 transition-colors ${img === activeImage ? "border-white" : "border-transparent opacity-60 hover:opacity-100"}`}
                  >
                    <Image src={mediaUrl(img)} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info panel */}
          <div className="relative flex items-center justify-center p-12 lg:p-16 bg-topbar">
            <div className="absolute inset-0 bg-topbar/90" />
            <div className="relative z-10 w-full max-w-md space-y-7 text-white">
              <div>
                <p className="text-[11px] tracking-[0.3em] uppercase text-cream font-light mb-3">{product.collectionName}</p>
                <h1 className="font-serif text-4xl lg:text-5xl font-thin leading-tight">{product.name}</h1>
              </div>

              <p className="font-serif text-2xl font-thin text-cream">
                {!activeAddon && !hasTextInput && product.priceFrom ? "From " : ""}{fmt(finalPrice)}
              </p>

              {variantGroups.map((group) => {
                const dk = `variant-${group.name}`;
                const isOpen = openDropdown === dk;
                const selected = selectedVariants[group.name] ?? "";
                return (
                  <div key={group.name} className="space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <label className="text-xs tracking-[0.2em] uppercase text-white/70 font-light">{group.name}</label>
                      {group.name.toLowerCase().includes("size") && (
                        <button type="button" onClick={() => setShowSizeChart(true)} className="text-xs text-cream/80 hover:text-cream underline underline-offset-2 font-light transition-colors">Find Your Size</button>
                      )}
                      {group.name.toLowerCase().includes("enamel") && (
                        <button type="button" onClick={() => setShowEnamelChart(true)} className="text-xs text-cream/80 hover:text-cream underline underline-offset-2 font-light transition-colors">View Colors</button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(isOpen ? null : dk)}
                      className="w-full bg-white/10 border border-white/20 text-white px-4 py-3 text-sm font-light outline-none flex items-center justify-between gap-3"
                    >
                      <span>{selected || "-"}</span>
                      <svg className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
                        <div className="absolute z-20 top-full left-0 right-0 bg-topbar border border-white/20 max-h-60 overflow-y-auto">
                          {group.choices.map((c) => {
                            const nc = normalizeChoice(c);
                            return (
                              <button
                                key={nc.label}
                                type="button"
                                onClick={() => {
                                  setSelectedVariants((prev) => ({ ...prev, [group.name]: nc.label }));
                                  if (nc.image) setActiveImage(nc.image);
                                  else setActiveImage(product.images?.[1] ?? product.images?.[0] ?? null);
                                  setOpenDropdown(null);
                                }}
                                className={`w-full px-4 py-3 text-sm font-light text-white hover:bg-white/10 text-left transition-colors ${selected === nc.label ? "bg-white/10" : ""}`}
                              >
                                {nc.label}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {selectAddonGroups.map((group) => {
                const dk = `addon-${group.name}`;
                const isOpen = openDropdown === dk;
                const selected = selectedAddons[group.name];
                const placeholder = group.placeholder || `Select ${group.name}`;
                return (
                  <div key={group.name} className="space-y-2 relative">
                    <label className="text-xs tracking-[0.2em] uppercase text-white/70 font-light">{group.name}</label>
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(isOpen ? null : dk)}
                      className="w-full bg-white/10 border border-white/20 text-white px-4 py-3 text-sm font-light outline-none flex items-center justify-between gap-3"
                    >
                      <span className={selected ? "" : "text-white/40"}>{selected || placeholder}</span>
                      <svg className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
                        <div className="absolute z-20 top-full left-0 right-0 bg-topbar border border-white/20 max-h-60 overflow-y-auto">
                          <button
                            type="button"
                            onClick={() => { setSelectedAddons((prev) => ({ ...prev, [group.name]: null })); setOpenDropdown(null); }}
                            className="w-full px-4 py-3 text-sm font-light text-white/40 hover:bg-white/10 text-left transition-colors"
                          >
                            {placeholder}
                          </button>
                          {group.options.map((o) => (
                            <button
                              key={o.label}
                              type="button"
                              onClick={() => { setSelectedAddons((prev) => ({ ...prev, [group.name]: o.label })); setOpenDropdown(null); }}
                              className={`w-full px-4 py-3 text-sm font-light text-white hover:bg-white/10 text-left transition-colors ${selected === o.label ? "bg-white/10" : ""}`}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {textAddonGroups.map((group) => {
                const val = textAddonValues[group.name] ?? "";
                const ppc = parseFloat(group.pricePerChar) || 0;
                return (
                  <div key={group.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs tracking-[0.2em] uppercase text-white/70 font-light">
                        {group.name}{group.required && <span className="text-red-400 ml-1">*</span>}
                      </label>
                      {group.name.toLowerCase().includes("enamel") && (
                        <button type="button" onClick={() => setShowEnamelChart(true)} className="text-xs text-cream/80 hover:text-cream underline underline-offset-2 font-light transition-colors">
                          View Colors
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        required={!!group.required}
                        minLength={group.required ? group.minLength : undefined}
                        maxLength={group.maxLength}
                        value={val}
                        onChange={(e) =>
                          setTextAddonValues((prev) => ({ ...prev, [group.name]: e.target.value }))
                        }
                        placeholder={`${group.minLength}-${group.maxLength} characters`}
                        className="w-full bg-white/10 border border-white/20 text-white px-4 py-3 pr-16 text-sm font-light outline-none placeholder:text-white/30"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/40 pointer-events-none">
                        {val.length}/{group.maxLength}
                      </span>
                    </div>
                    {val.length > 0 && ppc > 0 && (
                      <p className="text-xs text-white/50">
                        +{fmt(val.length * ppc)} ({val.length} x {fmt(ppc)})
                      </p>
                    )}
                  </div>
                );
              })}

              {photoUploadGroups.map((group) => {
                const url = photoUploadUrls[group.name];
                const uploading = photoUploading[group.name];
                return (
                  <div key={group.name} className="space-y-2">
                    <label className="text-xs tracking-[0.2em] uppercase text-white/70 font-light">{group.name}</label>
                    {url ? (
                      <div className="relative w-full aspect-square max-w-40">
                        <Image src={url} alt="Uploaded photo" fill className="object-cover" />
                        <button
                          type="button"
                          onClick={() => setPhotoUploadUrls((prev) => ({ ...prev, [group.name]: null }))}
                          className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white rounded-full text-xs flex items-center justify-center hover:bg-black/80 transition-colors"
                        >
                          x
                        </button>
                      </div>
                    ) : (
                      <label className={`flex flex-col items-center justify-center gap-2 border border-dashed border-white/30 px-4 py-6 cursor-pointer hover:border-white/60 transition-colors ${uploading ? "opacity-50 pointer-events-none" : ""}`}>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setPhotoUploading((prev) => ({ ...prev, [group.name]: true }));
                            const fd = new FormData();
                            fd.append("files", file);
                            const res = await fetch("/api/upload", { method: "POST", body: fd });
                            const data = await res.json();
                            if (data.urls?.[0]) setPhotoUploadUrls((prev) => ({ ...prev, [group.name]: data.urls[0] }));
                            setPhotoUploading((prev) => ({ ...prev, [group.name]: false }));
                          }}
                        />
                        {uploading ? (
                          <svg className="w-5 h-5 animate-spin text-white/60" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        )}
                        <span className="text-xs font-light text-white/50">{uploading ? "Uploading..." : "Upload photo"}</span>
                      </label>
                    )}
                  </div>
                );
              })}

              {productPickerGroups.map((group) => {
                const dk = `picker-${group.name}`;
                const isOpen = openDropdown === dk;
                const options = pickerProducts[group.categorySlug] ?? [];
                const selectedProduct = options.find((p) => p.name === selectedPickers[group.name]);
                return (
                  <div key={group.name} className="space-y-2 relative">
                    <label className="text-xs tracking-[0.2em] uppercase text-white/70 font-light">{group.name}</label>
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(isOpen ? null : dk)}
                      className="w-full bg-white/10 border border-white/20 text-white px-4 py-3 text-sm font-light outline-none flex items-center gap-3 text-left"
                    >
                      {selectedProduct?.images?.[0] ? (
                        <Image src={mediaUrl(selectedProduct.images[0])} alt="" width={32} height={32} className="w-8 h-8 object-cover shrink-0" />
                      ) : (
                        <div className="w-8 h-8 bg-white/10 shrink-0" />
                      )}
                      <span className={`flex-1 truncate ${selectedProduct ? "" : "text-white/40"}`}>{selectedProduct?.name || `Select ${group.name}`}</span>
                      <svg className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
                        <div className="absolute z-20 top-full left-0 right-0 bg-topbar border border-white/20 max-h-64 overflow-y-auto">
                          <button
                            type="button"
                            onClick={() => { setSelectedPickers((prev) => ({ ...prev, [group.name]: "" })); setOpenDropdown(null); }}
                            className="w-full px-4 py-3 text-sm font-light text-white/40 hover:bg-white/10 text-left transition-colors"
                          >
                            Select {group.name}
                          </button>
                          {options.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => { setSelectedPickers((prev) => ({ ...prev, [group.name]: p.name })); setOpenDropdown(null); }}
                              className={`w-full px-4 py-2.5 text-sm font-light text-white hover:bg-white/10 text-left flex items-center gap-3 transition-colors ${selectedPickers[group.name] === p.name ? "bg-white/10" : ""}`}
                            >
                              {p.images?.[0] ? (
                                <Image src={mediaUrl(p.images[0])} alt="" width={40} height={40} className="w-10 h-10 object-cover shrink-0" />
                              ) : (
                                <div className="w-10 h-10 bg-white/10 shrink-0" />
                              )}
                              <span>{p.name}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {radioAddonGroups.map((group) => {
                const selectedOpt = group.options.find((o) => o.label === selectedRadios[group.name]);
                return (
                  <div key={group.name} className="space-y-3">
                    <p className="text-sm font-light text-white/80 leading-relaxed">{group.name}</p>
                    <div className="space-y-2">
                      {group.options.map((opt) => (
                        <label key={opt.label} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name={group.name}
                            value={opt.label}
                            checked={selectedRadios[group.name] === opt.label}
                            onChange={() => {
                              setSelectedRadios((prev) => ({ ...prev, [group.name]: opt.label }));
                              setRadioSubValues((prev) => ({ ...prev, [group.name]: "" }));
                            }}
                            className="accent-gold"
                          />
                          <span className="text-sm font-light text-white/90">{opt.label}</span>
                        </label>
                      ))}
                    </div>
                    {selectedOpt?.subType === "select" && (() => {
                      const dk = `radio-sub-${group.name}`;
                      const isSubOpen = openDropdown === dk;
                      const subVal = radioSubValues[group.name];
                      return (
                        <div className="space-y-2 relative">
                          <label className="text-xs tracking-[0.2em] uppercase text-white/70 font-light">{selectedOpt.subLabel}</label>
                          <button
                            type="button"
                            onClick={() => setOpenDropdown(isSubOpen ? null : dk)}
                            className="w-full bg-white/10 border border-white/20 text-white px-4 py-3 text-sm font-light outline-none flex items-center justify-between gap-3"
                          >
                            <span className={subVal ? "" : "text-white/40"}>{subVal || `Select ${selectedOpt.subLabel}`}</span>
                            <svg className={`w-4 h-4 shrink-0 transition-transform ${isSubOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                          {isSubOpen && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)} />
                              <div className="absolute z-20 top-full left-0 right-0 bg-topbar border border-white/20 max-h-60 overflow-y-auto">
                                <button type="button" onClick={() => { setRadioSubValues((prev) => ({ ...prev, [group.name]: "" })); setOpenDropdown(null); }} className="w-full px-4 py-3 text-sm font-light text-white/40 hover:bg-white/10 text-left transition-colors">Select {selectedOpt.subLabel}</button>
                                {(selectedOpt.subOptions || []).map((so) => (
                                  <button key={so} type="button" onClick={() => { setRadioSubValues((prev) => ({ ...prev, [group.name]: so })); setOpenDropdown(null); }} className={`w-full px-4 py-3 text-sm font-light text-white hover:bg-white/10 text-left transition-colors ${subVal === so ? "bg-white/10" : ""}`}>{so}</button>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })()}
                    {selectedOpt?.subType === "text" && (
                      <div className="space-y-2">
                        <label className="text-xs tracking-[0.2em] uppercase text-white/70 font-light">{selectedOpt.subLabel}</label>
                        {selectedOpt.subHelper && (
                          <p className="text-xs text-white/50 font-light">{selectedOpt.subHelper}</p>
                        )}
                        <div className="relative">
                          <input
                            type="text"
                            maxLength={selectedOpt.subMaxLength}
                            value={radioSubValues[group.name]}
                            onChange={(e) => setRadioSubValues((prev) => ({ ...prev, [group.name]: e.target.value }))}
                            className="w-full bg-white/10 border border-white/20 text-white px-4 py-3 pr-16 text-sm font-light outline-none placeholder:text-white/30"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/40 pointer-events-none">
                            {radioSubValues[group.name].length}/{selectedOpt.subMaxLength}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {isEmbeddedBead && (
                <div className="border border-white/20 p-4">
                  <label className="flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={doubleWrap}
                        onChange={(e) => setDoubleWrap(e.target.checked)}
                        className="w-4 h-4 accent-gold"
                      />
                      <span className="text-sm font-light text-white/90">Double Wrap</span>
                    </div>
                    <span className="text-sm font-light text-cream">+{fmt(10)}</span>
                  </label>
                </div>
              )}

              {product.notes && (
                <div className="border border-white/20 px-4 py-3">
                  {product.notesLabel && (
                    <p className="text-[10px] tracking-[0.2em] uppercase text-white/50 mb-1">{product.notesLabel}</p>
                  )}
                  <p className="text-sm font-light text-white/70 whitespace-pre-line">{product.notes}</p>
                </div>
              )}

              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={isGift} onChange={(e) => { setIsGift(e.target.checked); setGiftMessage(""); }} className="w-4 h-4 accent-gold" />
                  <span className="text-sm font-light text-white/70">My order is a gift</span>
                </label>
                {isGift && (
                  <div className="mt-3">
                    <textarea
                      value={giftMessage}
                      onChange={(e) => setGiftMessage(e.target.value.slice(0, 250))}
                      rows={3}
                      maxLength={250}
                      placeholder="Write a personal message for the recipient..."
                      className="w-full bg-white/10 border border-white/20 px-3 py-2.5 text-sm font-light text-white placeholder:text-white/40 outline-none focus:border-white/40 transition-colors resize-none"
                    />
                    <p className="text-[10px] text-white/40 mt-1 text-right">{giftMessage.length}/250</p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center border border-white/20">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-12 text-white/70 hover:text-white text-lg font-light transition-colors">-</button>
                  <span className="w-10 text-center text-sm font-light text-white">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-12 text-white/70 hover:text-white text-lg font-light transition-colors">+</button>
                </div>
                <button
                  onClick={() => {
                    const radioAddons = Object.fromEntries(
                      radioAddonGroups.flatMap((g) => {
                        const entries = [[g.name, selectedRadios[g.name]]];
                        const opt = g.options.find((o) => o.label === selectedRadios[g.name]);
                        if (opt?.subType && radioSubValues[g.name]) entries.push([opt.subLabel || g.name, radioSubValues[g.name]]);
                        return entries;
                      })
                    );
                    const pickerAddons = Object.fromEntries(Object.entries(selectedPickers).filter(([, v]) => v));
                    const photoAddons = Object.fromEntries(Object.entries(photoUploadUrls).filter(([, v]) => v));
                    addItem({ id: product.id, name: product.name, price: finalPrice, currency: product.currency, images: product.images }, quantity, selectedVariants, { ...selectedAddons, ...textAddonValues, ...radioAddons, ...pickerAddons, ...photoAddons, ...(doubleWrap ? { "Double Wrap": "Yes (+10.000 KD)" } : {}) }, isGift, giftMessage);
                    setAdded(true);
                    setTimeout(() => setAdded(false), 2000);
                  }}
                  className="flex-1 bg-cream text-topbar text-xs tracking-[0.25em] uppercase py-4 font-light hover:opacity-90 transition-opacity"
                >
                  {added ? "Added" : "Add to Cart"}
                </button>
              </div>

              <div className="h-px bg-white/15" />

              <div className="space-y-1 text-sm font-light text-white/60">
                <p>Category: <Link href={`/categories/${product.categorySlug}`} className="hover:text-white transition-colors">{product.categoryName}</Link></p>
                {product.collectionName && (
                  <p>Collection: <Link href={`/collections/${product.collectionSlug}`} className="hover:text-white transition-colors">{product.collectionName}</Link></p>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="padding"><div className="h-px bg-border-soft" /></div>

        <section className="padding py-16">
          {(() => {
            const additionalRows = [
              ...variantGroups.map((g) => ({
                key: g.name,
                value: g.choices.map((c) => normalizeChoice(c).label).join(", "),
              })),
              ...(product.specs ? Object.entries(product.specs).map(([k, v]) => ({ key: k, value: v })) : []),
            ];
            const hasAdditional = additionalRows.length > 0;
            return (
              <>
                <div className="flex gap-0 border-b border-border-soft mb-10">
                  {["description", ...(hasAdditional ? ["additional"] : [])].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`px-6 py-3 text-sm font-light transition-colors border-b-2 -mb-px ${
                        activeTab === tab
                          ? "border-primary text-primary font-normal"
                          : "border-transparent text-text-muted hover:text-primary"
                      }`}
                    >
                      {tab === "description" ? "Description" : "Additional Information"}
                    </button>
                  ))}
                </div>

                {activeTab === "description" && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                    <div>
                      <div className="text-base leading-7 font-light text-text-muted mb-8" dangerouslySetInnerHTML={{ __html: (product.description || "").replace(/\\n/g, "<br>").replace(/\n/g, "<br>") }} />
                      {product.shortDescription && (
                        <p className="text-sm font-light text-text-muted leading-relaxed">{product.shortDescription}</p>
                      )}
                    </div>
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-xs tracking-[0.2em] uppercase text-primary font-normal mb-4">Delivery</h3>
                        <p className="text-sm leading-6 font-light text-text-muted">Expected delivery time is {product.deliveryTime}.</p>
                      </div>
                      <div className="border-t border-border-soft pt-6">
                        <h3 className="text-xs tracking-[0.2em] uppercase text-primary font-normal mb-4">Disclaimer</h3>
                        <ul className="space-y-2 text-sm leading-6 font-light text-text-muted list-disc pl-4">
                          <li>The weight of the stones and gold is an average value provided for reference purposes only.</li>
                          <li>Gold weight, Gems Values, and appearance may vary in the delivered piece.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "additional" && hasAdditional && (
                  <div className="overflow-x-auto">
                    <table className="w-full border border-border-soft text-sm font-light">
                      <tbody>
                        {additionalRows.map(({ key, value }, i) => (
                          <tr key={key} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/60"}>
                            <td className="px-5 py-3.5 font-normal text-primary border-r border-border-soft w-48 align-top">{key}</td>
                            <td className="px-5 py-3.5 text-text-muted">{value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            );
          })()}
        </section>

        {related.length > 0 && (
          <section className="padding pb-20">
            <h2 className="font-serif text-[42px] font-thin text-primary mb-10">You May Also Like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        <NewsletterSection />
        <InstagramSection />
      </main>

      {showEnamelChart && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/70 overflow-y-auto"
          onClick={() => setShowEnamelChart(false)}
        >
          <div className="relative max-w-2xl w-full my-8" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowEnamelChart(false)}
              className="absolute -top-3 -right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center text-topbar hover:bg-gray-100 transition-colors z-10 text-sm font-light"
            >
              x
            </button>
            <Image src={enamelColors} alt="Enamel Colors" className="w-full h-auto rounded" />
          </div>
        </div>
      )}

      {showSizeChart && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/70 overflow-y-auto"
          onClick={() => setShowSizeChart(false)}
        >
          <div className="relative max-w-2xl w-full my-8" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowSizeChart(false)}
              className="absolute -top-3 -right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center text-topbar hover:bg-gray-100 transition-colors z-10 text-sm font-light"
            >
              x
            </button>
            <Image src={ringSizeChart} alt="Ring Size Chart" className="w-full h-auto rounded" />
          </div>
        </div>
      )}
    </>
  );
}
