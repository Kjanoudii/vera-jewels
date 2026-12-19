"use client";

const KW_GOVERNORATES = [
  "Kuwait City (العاصمة)", "Hawalli (حولي)", "Farwaniya (الفروانية)",
  "Ahmadi (الأحمدي)", "Jahra (الجهراء)", "Mubarak Al-Kabeer (مبارك الكبير)",
];
const SA_REGIONS = [
  "Riyadh", "Makkah", "Madinah", "Al Qassim", "Eastern Province",
  "Asir", "Tabuk", "Hail", "Northern Borders", "Jizan", "Najran", "Al Bahah", "Al Jawf",
];
const UAE_EMIRATES = [
  "Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah",
];
const BH_GOVERNORATES = ["Capital", "Muharraq", "Northern", "Southern"];
const OM_GOVERNORATES = [
  "Muscat", "Dhofar", "Musandam", "Al Buraymi", "Ad Dakhiliyah",
  "Ash Sharqiyah North", "Ash Sharqiyah South", "Al Batinah North",
  "Al Batinah South", "Al Dhahirah", "Al Wusta",
];

export const GCC_COUNTRIES = ["Kuwait", "Saudi Arabia", "United Arab Emirates", "Qatar", "Bahrain", "Oman"];

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-[10px] tracking-[0.2em] uppercase text-text-muted mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function RegionSelect({ label, options, value, onChange, inputClass }) {
  return (
    <Field label={label}>
      <select required value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        <option value="">Select {label.split(" ")[0]}</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </Field>
  );
}

export default function GCCAddressFields({ country, address, setField, inputClass }) {
  const f = (field) => address[field] ?? "";
  const inp = (field, label, placeholder, required = false) => (
    <Field label={label}>
      <input required={required} value={f(field)} onChange={(e) => setField(field, e.target.value)} placeholder={placeholder} className={inputClass} />
    </Field>
  );

  if (country === "Kuwait") return (
    <>
      <RegionSelect label="Governorate (المحافظة)" options={KW_GOVERNORATES} value={f("governorate")} onChange={(v) => setField("governorate", v)} inputClass={inputClass} />
      {inp("area", "Area (المنطقة) *", "e.g. Salmiya", true)}
      <div className="grid grid-cols-2 gap-4">
        {inp("block", "Block", "e.g. 5")}
        {inp("street", "Street", "e.g. 12")}
      </div>
      <div className="grid grid-cols-3 gap-4">
        {inp("house", "House / Building", "e.g. 7")}
        {inp("floor", "Floor", "e.g. 3")}
        {inp("apartment", "Apartment", "e.g. 12")}
      </div>
    </>
  );

  if (country === "Saudi Arabia") return (
    <>
      <RegionSelect label="Region / Province" options={SA_REGIONS} value={f("governorate")} onChange={(v) => setField("governorate", v)} inputClass={inputClass} />
      {inp("area", "City *", "e.g. Riyadh", true)}
      {inp("block", "District / Neighbourhood", "e.g. Al Olaya")}
      {inp("street", "Street", "Street name or number")}
      <div className="grid grid-cols-2 gap-4">
        {inp("house", "Building Number", "e.g. 1234")}
        {inp("floor", "Postal Code", "e.g. 12345")}
      </div>
    </>
  );

  if (country === "United Arab Emirates") return (
    <>
      <RegionSelect label="Emirate" options={UAE_EMIRATES} value={f("governorate")} onChange={(v) => setField("governorate", v)} inputClass={inputClass} />
      {inp("area", "City *", "e.g. Dubai", true)}
      {inp("block", "Area / Community", "e.g. Jumeirah")}
      {inp("street", "Street", "Street name or number")}
      {inp("house", "Building / Villa", "Building name or number")}
      <div className="grid grid-cols-2 gap-4">
        {inp("floor", "Floor", "e.g. 3")}
        {inp("apartment", "Apartment / Unit", "e.g. 201")}
      </div>
    </>
  );

  if (country === "Qatar") return (
    <>
      {inp("area", "City *", "e.g. Doha", true)}
      {inp("block", "Zone", "e.g. Zone 38")}
      {inp("street", "Street", "Street number or name")}
      {inp("house", "Building / Villa", "Building number")}
    </>
  );

  if (country === "Bahrain") return (
    <>
      <RegionSelect label="Governorate" options={BH_GOVERNORATES} value={f("governorate")} onChange={(v) => setField("governorate", v)} inputClass={inputClass} />
      {inp("area", "Area / Town *", "e.g. Manama", true)}
      <div className="grid grid-cols-2 gap-4">
        {inp("block", "Road / Block", "e.g. Road 1234")}
        {inp("house", "Building / House", "Building number")}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {inp("floor", "Floor", "optional")}
        {inp("apartment", "Apartment", "optional")}
      </div>
    </>
  );

  if (country === "Oman") return (
    <>
      <RegionSelect label="Governorate" options={OM_GOVERNORATES} value={f("governorate")} onChange={(v) => setField("governorate", v)} inputClass={inputClass} />
      {inp("area", "Wilayat / Town *", "e.g. Muscat", true)}
      {inp("block", "Area / Neighbourhood", "e.g. Al Qurum")}
      {inp("street", "Street", "Street name or number")}
      {inp("house", "Building / House", "Building number")}
    </>
  );

  return (
    <>
      {inp("area", "City *", "City or town", true)}
      <Field label="Address *">
        <textarea required rows={3} value={f("addressLine")} onChange={(e) => setField("addressLine", e.target.value)} placeholder="Street address, building, district..." className={inputClass} />
      </Field>
      {inp("floor", "Postal / ZIP Code", "e.g. 10001")}
    </>
  );
}
