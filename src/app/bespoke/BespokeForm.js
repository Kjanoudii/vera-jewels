"use client";

import { useState, useRef } from "react";
import Image from "next/image";

const BUDGET_OPTIONS = [
  { value: "500-1000", label: "500 - 1,000 KD" },
  { value: "1000-2000", label: "1,000 - 2,000 KD" },
  { value: "2000+", label: "2,000+ KD" },
];

const TIME_OPTIONS = [
  { value: "morning", label: "Morning", sub: "10:00 am - 1:00 pm" },
  { value: "afternoon", label: "Afternoon", sub: "1:00 pm - 4:00 pm" },
  { value: "evening", label: "Evening", sub: "4:00 pm - 7:00 pm" },
];

const STAGES = [
  { label: "Submit Inquiry", done: true },
  { label: "Call within 48 hrs" },
  { label: "Design + Estimate Approval" },
  { label: "Production" },
  { label: "Delivery" },
];

function StepIndicator({ current, total }) {
  return (
    <div className="flex items-center gap-2 mb-8">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-0.5 flex-1 transition-colors duration-300 ${i < current ? "bg-topbar" : "bg-gray-200"}`}
        />
      ))}
    </div>
  );
}

function OptionCard({ selected, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left border px-5 py-4 transition-colors cursor-pointer ${
        selected
          ? "border-topbar bg-topbar/5"
          : "border-gray-200 hover:border-gray-400"
      }`}
    >
      {children}
    </button>
  );
}

export default function BespokeForm({ user }) {
  const [step, setStep] = useState(1);
  const [hasReference, setHasReference] = useState(null);
  const [referenceImage, setReferenceImage] = useState(null);
  const [referencePreview, setReferencePreview] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef();

  const TOTAL_STEPS = 4;

  async function handleImageUpload(file) {
    if (!file) return;
    setUploadingImage(true);
    setReferencePreview(URL.createObjectURL(file));
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/bespoke/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (data.url) setReferenceImage(data.url);
    } catch {
      setError("Image upload failed. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  }

  function canAdvance() {
    if (step === 1) {
      if (hasReference === null) return false;
      if (hasReference === true) return referenceImage !== null;
      return true;
    }
    if (step === 2) return !!budget;
    if (step === 3) return !!preferredTime;
    if (step === 4) return name.trim() && phone.trim();
    return false;
  }

  async function handleSubmit() {
    if (!canAdvance()) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/bespoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceImage: referenceImage ?? null,
          budget,
          notes: notes.trim() || null,
          preferredTime,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || null,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Something went wrong. Please try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "w-full border border-gray-200 px-4 py-3 text-sm font-light text-primary outline-none focus:border-topbar transition-colors bg-white placeholder:text-gray-300";
  const labelClass =
    "block text-[10px] tracking-[0.2em] uppercase text-text-muted mb-2";

  if (submitted) {
    return (
      <div className="text-center py-8">
        <p className="font-serif text-4xl font-thin text-primary mb-3">
          Thank you
        </p>
        <p className="text-sm text-text-muted font-light mb-12">
          We've received your inquiry and will be in touch within 48 hours.
        </p>

        <div className="relative max-w-xs mx-auto">
          <div className="absolute left-4 top-5 bottom-5 w-px bg-gray-200" />
          <div className="space-y-6">
            {STAGES.map((stage, i) => (
              <div key={i} className="relative flex items-center gap-5">
                <div
                  className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center z-10 border-2 ${stage.done ? "bg-topbar border-topbar" : "bg-white border-gray-200"}`}
                >
                  {stage.done ? (
                    <svg
                      className="w-3.5 h-3.5 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-gray-300" />
                  )}
                </div>
                <p
                  className={`text-sm font-light ${stage.done ? "text-topbar font-normal" : "text-text-muted"}`}
                >
                  {stage.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <StepIndicator current={step} total={TOTAL_STEPS} />

      {/* Step 1 - Reference */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <p className="text-[10px] tracking-[0.3em] uppercase text-text-muted mb-2">
              Step 1 of 4
            </p>
            <h2 className="font-serif text-3xl font-thin text-primary mb-1">
              Do you have a design or reference?
            </h2>
            <p className="text-sm text-text-muted font-light">
              A photo, sketch, or inspiration image helps us understand your
              vision.
            </p>
          </div>

          <div className="space-y-3">
            <OptionCard
              selected={hasReference === true}
              onClick={() => setHasReference(true)}
            >
              <p className="text-sm font-light text-primary">
                Yes, I have a reference
              </p>
              <p className="text-xs text-text-muted mt-0.5">
                Upload an image or inspiration photo
              </p>
            </OptionCard>
            <OptionCard
              selected={hasReference === false}
              onClick={() => {
                setHasReference(false);
                setReferenceImage(null);
                setReferencePreview(null);
              }}
            >
              <p className="text-sm font-light text-primary">
                No, I'd like to schedule a call
              </p>
              <p className="text-xs text-text-muted mt-0.5">
                We'll discuss your vision together
              </p>
            </OptionCard>
          </div>

          {hasReference === true && (
            <div>
              {referencePreview ? (
                <div>
                  <div className="relative w-full aspect-video bg-gray-100 overflow-hidden">
                    <Image
                      src={referencePreview}
                      alt="Reference"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceImage(null);
                      setReferencePreview(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    className="mt-2 text-xs text-text-muted hover:text-red-500 transition-colors"
                  >
                    Remove image
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploadingImage}
                  className="w-full border-2 border-dashed border-gray-200 py-10 text-center hover:border-topbar transition-colors group disabled:opacity-50"
                >
                  <svg
                    className="w-8 h-8 text-gray-300 group-hover:text-topbar/50 mx-auto mb-3 transition-colors"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="text-sm text-text-muted font-light">
                    {uploadingImage
                      ? "Uploading..."
                      : "Tap to upload your reference image"}
                  </p>
                  <p className="text-xs text-gray-300 mt-1">JPG, PNG or WEBP</p>
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e.target.files[0])}
              />
            </div>
          )}
        </div>
      )}

      {/* Step 2 - Budget + Notes */}
      {step === 2 && (
        <div className="space-y-8">
          <div>
            <p className="text-[10px] tracking-[0.3em] uppercase text-text-muted mb-2">
              Step 2 of 4
            </p>
            <h2 className="font-serif text-3xl font-thin text-primary mb-1">
              Design Preferences
            </h2>
            <p className="text-sm text-text-muted font-light">
              Help us understand the look and feel you're going for.
            </p>
          </div>

          {/* Budget */}
          <div className="space-y-3">
            <p className={labelClass}>Budget</p>
            {BUDGET_OPTIONS.map((opt) => (
              <OptionCard
                key={opt.value}
                selected={budget === opt.value}
                onClick={() => setBudget(opt.value)}
              >
                <p className="text-sm font-light text-primary">{opt.label}</p>
              </OptionCard>
            ))}
          </div>

          {/* Notes */}
          <div className="space-y-3">
            <p className={labelClass}>Help us understand your dream piece</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className={inputClass}
            />
          </div>
        </div>
      )}

      {/* Step 3 - Preferred Call Time */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <p className="text-[10px] tracking-[0.3em] uppercase text-text-muted mb-2">
              Step 3 of 4
            </p>
            <h2 className="font-serif text-3xl font-thin text-primary mb-1">
              When should we call you?
            </h2>
            <p className="text-sm text-text-muted font-light">
              Choose the time that works best for an initial consultation.
            </p>
          </div>
          <div className="space-y-3">
            {TIME_OPTIONS.map((opt) => (
              <OptionCard
                key={opt.value}
                selected={preferredTime === opt.value}
                onClick={() => setPreferredTime(opt.value)}
              >
                <p className="text-sm font-light text-primary">{opt.label}</p>
                <p className="text-xs text-text-muted mt-0.5">{opt.sub}</p>
              </OptionCard>
            ))}
          </div>
        </div>
      )}

      {/* Step 4 - Contact Info */}
      {step === 4 && (
        <div className="space-y-6">
          <div>
            <p className="text-[10px] tracking-[0.3em] uppercase text-text-muted mb-2">
              Step 4 of 4
            </p>
            <h2 className="font-serif text-3xl font-thin text-primary mb-1">
              Your contact details
            </h2>
            <p className="text-sm text-text-muted font-light">
              So we know how to reach you for your consultation.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className={labelClass}>Full Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Phone Number *</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 XXX XXX XXXX"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-4 text-sm text-red-500 bg-red-50 px-4 py-3">{error}</p>
      )}

      {/* Navigation */}
      <div
        className={`mt-8 flex ${step > 1 ? "justify-between" : "justify-end"}`}
      >
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="text-sm text-text-muted hover:text-primary transition-colors font-light"
          >
            &lt; Back
          </button>
        )}
        {step < TOTAL_STEPS ? (
          <button
            type="button"
            onClick={() => {
              if (canAdvance()) setStep((s) => s + 1);
            }}
            disabled={!canAdvance()}
            className="bg-topbar text-white text-xs tracking-[0.2em] uppercase px-8 py-3.5 hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canAdvance() || submitting}
            className="bg-topbar text-white text-xs tracking-[0.2em] uppercase px-8 py-3.5 hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            {submitting ? "Submitting..." : "Submit Inquiry"}
          </button>
        )}
      </div>
    </div>
  );
}
