export const GCC_COUNTRIES = [
  { code: "KW", name: "Kuwait" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "BH", name: "Bahrain" },
  { code: "QA", name: "Qatar" },
  { code: "OM", name: "Oman" },
];

export const GCC_CODES = new Set(["KW", "SA", "AE", "BH", "QA", "OM"]);

export const GCC_NAME_TO_CODE = Object.fromEntries(GCC_COUNTRIES.map((c) => [c.name, c.code]));
export const GCC_CODE_TO_NAME = Object.fromEntries(GCC_COUNTRIES.map((c) => [c.code, c.name]));

export const OTHER_COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina",
  "Armenia","Australia","Austria","Azerbaijan","Bahamas","Bangladesh","Barbados","Belarus",
  "Belgium","Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil",
  "Brunei","Bulgaria","Burkina Faso","Burundi","Cabo Verde","Cambodia","Cameroon","Canada",
  "Central African Republic","Chad","Chile","China","Colombia","Comoros","Congo","Costa Rica",
  "Croatia","Cuba","Cyprus","Czech Republic","Denmark","Djibouti","Dominica",
  "Dominican Republic","Ecuador","Egypt","El Salvador","Equatorial Guinea","Eritrea",
  "Estonia","Eswatini","Ethiopia","Fiji","Finland","France","Gabon","Gambia","Georgia",
  "Germany","Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau","Guyana","Haiti",
  "Honduras","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Italy","Jamaica",
  "Japan","Jordan","Kazakhstan","Kenya","Kiribati","North Korea","South Korea","Kosovo",
  "Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein",
  "Lithuania","Luxembourg","Madagascar","Malawi","Malaysia","Maldives","Mali","Malta",
  "Marshall Islands","Mauritania","Mauritius","Mexico","Micronesia","Moldova","Monaco",
  "Mongolia","Montenegro","Morocco","Mozambique","Myanmar","Namibia","Nauru","Nepal",
  "Netherlands","New Zealand","Nicaragua","Niger","Nigeria","North Macedonia","Norway",
  "Pakistan","Palau","Palestine","Panama","Papua New Guinea","Paraguay","Peru","Philippines",
  "Poland","Portugal","Romania","Russia","Rwanda","Saint Kitts and Nevis","Saint Lucia",
  "Saint Vincent and the Grenadines","Samoa","San Marino","Senegal","Serbia","Seychelles",
  "Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands","Somalia","South Africa",
  "South Sudan","Spain","Sri Lanka","Sudan","Suriname","Sweden","Switzerland","Syria",
  "Taiwan","Tajikistan","Tanzania","Thailand","Timor-Leste","Togo","Tonga",
  "Trinidad and Tobago","Tunisia","Turkey","Turkmenistan","Tuvalu","Uganda","Ukraine",
  "United Kingdom","United States","Uruguay","Uzbekistan","Vanuatu","Vatican City",
  "Venezuela","Vietnam","Yemen","Zambia","Zimbabwe",
];

export const NON_GCC_LAYOUT = [
  [{ key: "address1", label: "Address Line 1 *", type: "text" }],
  [{ key: "address2", label: "Address Line 2", type: "text" }],
  [{ key: "city", label: "City *", type: "text" }, { key: "postalCode", label: "Postal Code", type: "text" }],
];

// Each entry = array of rows; each row = array of fields.
// type: "select" | "text" | "textarea"
export const ADDRESS_LAYOUT = {
  KW: [
    [{ key: "governorate", label: "Governorate *", type: "select", options: ["Kuwait City", "Hawalli", "Farwaniya", "Ahmadi", "Jahra", "Mubarak Al-Kabeer"] }],
    [{ key: "area", label: "Area *", type: "text" }],
    [{ key: "block", label: "Block", type: "text" }, { key: "street", label: "Street", type: "text" }],
    [{ key: "house", label: "House", type: "text" }, { key: "floor", label: "Floor", type: "text" }, { key: "apartment", label: "Apt", type: "text" }],
    [{ key: "details", label: "Address Details", type: "textarea" }],
  ],
  SA: [
    [{ key: "city", label: "City *", type: "text" }],
    [{ key: "district", label: "District / Neighborhood", type: "text" }],
    [{ key: "street", label: "Street", type: "text" }],
    [{ key: "building", label: "Building No.", type: "text" }, { key: "postalCode", label: "Postal Code", type: "text" }],
    [{ key: "details", label: "Address Details", type: "textarea" }],
  ],
  AE: [
    [{ key: "emirate", label: "Emirate *", type: "select", options: ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"] }],
    [{ key: "area", label: "Area / Community *", type: "text" }],
    [{ key: "street", label: "Street / Road", type: "text" }],
    [{ key: "building", label: "Building", type: "text" }, { key: "apartment", label: "Flat / Unit", type: "text" }],
    [{ key: "details", label: "Address Details", type: "textarea" }],
  ],
  BH: [
    [{ key: "city", label: "City *", type: "text" }],
    [{ key: "area", label: "Area *", type: "text" }],
    [{ key: "road", label: "Road", type: "text" }, { key: "building", label: "Building", type: "text" }],
    [{ key: "apartment", label: "Flat", type: "text" }],
    [{ key: "details", label: "Address Details", type: "textarea" }],
  ],
  QA: [
    [{ key: "city", label: "City *", type: "text" }],
    [{ key: "zone", label: "Zone / District", type: "text" }],
    [{ key: "street", label: "Street", type: "text" }],
    [{ key: "building", label: "Building", type: "text" }, { key: "apartment", label: "Flat / Unit", type: "text" }],
    [{ key: "details", label: "Address Details", type: "textarea" }],
  ],
  OM: [
    [{ key: "governorate", label: "Governorate *", type: "select", options: ["Muscat", "Dhofar", "Musandam", "Al Buraimi", "Ad Dakhiliyah", "Ash Sharqiyyah North", "Ash Sharqiyyah South", "Al Batinah North", "Al Batinah South", "Al Wusta", "Az Zahirah"] }],
    [{ key: "wilayat", label: "Wilayat / City *", type: "text" }],
    [{ key: "area", label: "Area", type: "text" }, { key: "street", label: "Street", type: "text" }],
    [{ key: "building", label: "Building", type: "text" }],
    [{ key: "details", label: "Address Details", type: "textarea" }],
  ],
};

export const REQUIRED_FIELDS = {
  KW: ["governorate", "area"],
  SA: ["city"],
  AE: ["emirate", "area"],
  BH: ["city", "area"],
  QA: ["city"],
  OM: ["governorate", "wilayat"],
};

export const FIELD_LABELS = {
  governorate: "Governorate", area: "Area", block: "Block", street: "Street",
  house: "House", city: "City", district: "District", building: "Building",
  emirate: "Emirate", road: "Road", zone: "Zone", wilayat: "Wilayat",
  postalCode: "Postal Code", apartment: "Flat", floor: "Floor", details: "Details",
  address1: "Address Line 1", address2: "Address Line 2",
};

// Profile storage:
// - KW users: dedicated DB columns (governorate, area, block, street, house, floor, apartment, addressDetails)
// - Non-KW users: addressDetails column stores the full address as JSON, other columns nulled
export function parseProfileAddress(user) {
  const code = user.country || "KW";
  if (code === "KW") {
    return {
      governorate: user.governorate || "",
      area: user.area || "",
      block: user.block || "",
      street: user.street || "",
      house: user.house || "",
      floor: user.floor || "",
      apartment: user.apartment || "",
      details: user.addressDetails || "",
    };
  }
  try {
    return JSON.parse(user.addressDetails || "{}");
  } catch {
    return {};
  }
}
