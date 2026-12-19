import { Document, Page, Text, View, Image, StyleSheet, renderToBuffer, Svg, Path, Font } from "@react-pdf/renderer";
import React from "react";
import path from "path";
import sharp from "sharp";

Font.register({
  family: "DMSans",
  fonts: [
    { src: path.join(process.cwd(), "public/fonts/DMSans-Regular.ttf") },
  ],
});

Font.register({
  family: "Cairo",
  src: path.join(process.cwd(), "public/fonts/static/Cairo-Regular.ttf"),
});

const logoFile = path.join(process.cwd(), "src/images/home-page/logo.png");

async function loadLogo() {
  const buf = await sharp(logoFile).resize(600, null, { fit: "inside" }).png({ quality: 100 }).toBuffer();
  return `data:image/png;base64,${buf.toString("base64")}`;
}

async function loadProductImageSrc(urlPath) {
  if (!urlPath) return null;
  try {
    let pngBuffer;
    if (!urlPath.startsWith("http") && !urlPath.startsWith("/")) {
      urlPath = `${process.env.MINIO_PUBLIC_URL}/${urlPath}`;
    }
    if (urlPath.startsWith("http://") || urlPath.startsWith("https://")) {
      const res = await fetch(urlPath);
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      pngBuffer = await sharp(buf).resize(120, 120, { fit: "cover" }).png().toBuffer();
    } else {
      const filePath = path.join(process.cwd(), "public", urlPath);
      pngBuffer = await sharp(filePath).resize(120, 120, { fit: "cover" }).png().toBuffer();
    }
    return `data:image/png;base64,${pngBuffer.toString("base64")}`;
  } catch {
    return null;
  }
}

function latinOnly(str) {
  return str ? str.replace(/\s*\([؀-ۿ\s]+\)/g, "").trim() : str;
}

const GREEN   = "#2D4138";
const GRAY    = "#888888";
const BEIGE   = "#c6c6c5";
const BORDER  = "#cccccc";

function Icon({ paths, size = 9 }) {
  return (
    <View style={{ width: size, height: size, marginRight: 4 }}>
      <Svg viewBox="0 0 24 24" width={size} height={size}>
        {paths.map((d, i) => (
          <Path key={i} d={d} stroke={GRAY} strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </Svg>
    </View>
  );
}

const ICONS = {
  globe: ["M12 2a10 10 0 100 20A10 10 0 0012 2z","M2 12h20","M12 2c-2.76 3.5-4.5 7-4.5 10s1.74 6.5 4.5 10M12 2c2.76 3.5 4.5 7 4.5 10s-1.74 6.5-4.5 10"],
  ig:    ["M7.5 2h9A5.5 5.5 0 0122 7.5v9A5.5 5.5 0 0116.5 22h-9A5.5 5.5 0 012 16.5v-9A5.5 5.5 0 017.5 2z","M12 8.5a3.5 3.5 0 110 7 3.5 3.5 0 010-7z"],
  phone: ["M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013 11.43a2 2 0 011.99-2.18h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L9.91 16.4a16 16 0 006.65 6.65l1.24-1.34a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z"],
  mail:  ["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z","M22 6l-10 7L2 6"],
};

function fmt(n) {
  const fixed = Number(n).toFixed(3);
  const [int, dec] = fixed.split(".");
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${dec} KD`;
}

function buildAddressLine(address) {
  if (!address) return "";
  if (address.details) return address.details;
  if (address.addressLine) {
    return [address.addressLine, address.city, address.postcode, address.country].filter(Boolean).join(", ");
  }
  return [
    latinOnly(address.governorate),
    address.area,
    address.block  && `Block ${address.block}`,
    address.street && `Street ${address.street}`,
    address.house  && `House ${address.house}`,
  ].filter(Boolean).join(", ");
}

const thCell = {
  paddingVertical: 7, paddingHorizontal: 7,
  borderRightWidth: 1, borderRightColor: BORDER,
};
const tdCell = {
  paddingVertical: 9, paddingHorizontal: 7,
  borderBottomWidth: 1, borderBottomColor: BORDER,
  borderRightWidth: 1, borderRightColor: BORDER,
};

function InvoiceDoc({ order, items, imageSrcs, logoSrc, isRepair, disclaimer }) {
  const address     = order.deliveryAddress ?? {};
  const civilId     = order.user?.civilId ?? order.civilId ?? "";
  const invoiceDate = new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const invoiceNum  = order.invoiceNumber ?? order.orderNumber;
  const addressLine = buildAddressLine(address);

  const itemsTotal = items.reduce((sum, i) => sum + (i.price || 0) * (i.quantity || 1), 0);
  const invoiceTotal = itemsTotal || order.total;
  const voucherDiscount = order.voucherDiscount || 0;
  const orderDiscount = itemsTotal > 0 ? Math.round(Math.max(0, itemsTotal - order.total - voucherDiscount) * 1000) / 1000 : 0;
  const hasDiscount = orderDiscount > 0 || voucherDiscount > 0;

  const paymentRows = [
    { label: "Full Name:",       value: order.customerName },
    { label: "Civil ID Number:", value: civilId },
    { label: "Address:",         value: addressLine },
    { label: "Phone Number:",    value: order.customerPhone },
    { label: "Email:",           value: order.customerEmail },
  ].filter((r) => r.value);

  return (
    <Document>
      <Page
        size="A4"
        style={{
          backgroundColor: "#fff",
          paddingBottom: 0,
          fontFamily: "DMSans",
          fontSize: 10,
          color: "#2d2d2d",
          flexDirection: "column",
        }}
      >
        <View style={{ backgroundColor: BEIGE, paddingHorizontal: 32, paddingTop: 24, paddingBottom: 20 }}>
          <Image src={logoSrc} style={{ width: 160, height: 34, objectFit: "contain", objectPositionX: 0, objectPositionY: 0 }} />
        </View>

        <View style={{ flex: 1, paddingHorizontal: 32, paddingTop: 28, paddingBottom: 20 }}>

          <View style={{ alignItems: "flex-end", marginBottom: 24 }}>
            {isRepair && (
              <Text style={{ fontSize: 8, letterSpacing: 1.5, color: GRAY, marginBottom: 6 }}>REPAIR</Text>
            )}
            <View style={{ flexDirection: "row", marginBottom: 3 }}>
              <Text style={{ fontSize: 9, color: GRAY }}>INVOICE:  </Text>
              <Text style={{ fontSize: 9 }}>#{invoiceNum}</Text>
            </View>
            <View style={{ flexDirection: "row" }}>
              <Text style={{ fontSize: 9, color: GRAY }}>Date:  </Text>
              <Text style={{ fontSize: 9 }}>{invoiceDate}</Text>
            </View>
          </View>

          <View style={{ marginBottom: 0 }}>
            <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: BORDER }}>
              <View style={[thCell, { flex: 1 }]}><Text style={{ fontSize: 8, color: GRAY }}>ITEM</Text></View>
              <View style={[thCell, { width: 65 }]}><Text style={{ fontSize: 8, color: GRAY, textAlign: "center" }}>GOLD COLOR</Text></View>
              <View style={[thCell, { width: 50 }]}><Text style={{ fontSize: 8, color: GRAY, textAlign: "center" }}>TOTAL CT.</Text></View>
              <View style={[thCell, { width: 50 }]}><Text style={{ fontSize: 8, color: GRAY, textAlign: "center" }}>GRAMS</Text></View>
              <View style={[thCell, { width: 50 }]}><Text style={{ fontSize: 8, color: GRAY, textAlign: "center" }}>QUANTITY</Text></View>
              <View style={[thCell, { width: 80, borderRightWidth: 0 }]}><Text style={{ fontSize: 8, color: GRAY, textAlign: "right" }}>PRICE</Text></View>
            </View>

            {items.map((item, i) => (
              <View key={i} style={{ flexDirection: "row" }}>
                <View style={[tdCell, { flex: 1, flexDirection: "row", alignItems: "center", borderBottomWidth: i === items.length - 1 ? 0 : 1 }]}>
                  {imageSrcs[i] && (
                    <Image src={imageSrcs[i]} style={{ width: 34, height: 34, objectFit: "cover", marginRight: 7 }} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 10, fontFamily: "Cairo" }}>{item.productName}</Text>
                    {item.description ? (
                      <Text style={{ fontSize: 8, color: GRAY, marginTop: 2, lineHeight: 1.4, fontFamily: "Cairo" }}>{item.description}</Text>
                    ) : null}
                  </View>
                </View>
                <View style={[tdCell, { width: 65, borderBottomWidth: i === items.length - 1 ? 0 : 1 }]}>
                  {(() => { const gc = item.goldColor ?? (i === 0 ? order.goldColor : null); return (
                    <Text style={{ fontSize: 10, textAlign: "center", color: gc ? "#2d2d2d" : "#bbb" }}>
                      {gc ?? "-"}
                    </Text>
                  ); })()}
                </View>
                <View style={[tdCell, { width: 50, borderBottomWidth: i === items.length - 1 ? 0 : 1 }]}>
                  <Text style={{ fontSize: 10, textAlign: "center", color: item.carats != null ? "#2d2d2d" : "#bbb" }}>
                    {item.carats != null ? `${item.carats}` : "-"}
                  </Text>
                </View>
                <View style={[tdCell, { width: 50, borderBottomWidth: i === items.length - 1 ? 0 : 1 }]}>
                  <Text style={{ fontSize: 10, textAlign: "center", color: item.weight != null ? "#2d2d2d" : "#bbb" }}>
                    {item.weight != null ? `${item.weight}g` : "-"}
                  </Text>
                </View>
                <View style={[tdCell, { width: 50, borderBottomWidth: i === items.length - 1 ? 0 : 1 }]}>
                  <Text style={{ fontSize: 10, textAlign: "center" }}>{item.quantity}</Text>
                </View>
                <View style={[tdCell, { width: 80, borderRightWidth: 0, borderBottomWidth: i === items.length - 1 ? 0 : 1 }]}>
                  <Text style={{ fontSize: 10, textAlign: "right" }}>{fmt(item.price * item.quantity)}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={{ marginBottom: 24 }}>
            {hasDiscount && (
              <View style={{ flexDirection: "row", paddingVertical: 6 }}>
                <Text style={{ flex: 1, fontSize: 8, letterSpacing: 1, color: GRAY }}>SUBTOTAL:</Text>
                <Text style={{ fontSize: 8, color: GRAY }}>{fmt(itemsTotal)}</Text>
              </View>
            )}
            {orderDiscount > 0.001 && (
              <View style={{ flexDirection: "row", paddingVertical: 4 }}>
                <Text style={{ flex: 1, fontSize: 8, letterSpacing: 1, color: GRAY }}>DISCOUNT:</Text>
                <Text style={{ fontSize: 8, color: GRAY }}>-{fmt(orderDiscount)}</Text>
              </View>
            )}
            {voucherDiscount > 0 && (
              <View style={{ flexDirection: "row", paddingVertical: 4 }}>
                <Text style={{ flex: 1, fontSize: 8, letterSpacing: 1, color: GRAY }}>VOUCHER DISCOUNT:</Text>
                <Text style={{ fontSize: 8, color: GRAY }}>-{fmt(voucherDiscount)}</Text>
              </View>
            )}
            <View style={{ flexDirection: "row", paddingVertical: 10 }}>
              <Text style={{ flex: 1, fontSize: 8, letterSpacing: 1, color: "#333" }}>TOTAL:</Text>
              <Text style={{ fontSize: 8 }}>{fmt(order.total)}</Text>
            </View>
          </View>

          <Text style={{ fontSize: 38, fontFamily: "Times-Roman", color: GREEN, marginBottom: 20, letterSpacing: 0.5 }}>Thank you</Text>

          <View style={{ marginBottom: 20 }}>
            <Text style={{ fontSize: 8, letterSpacing: 2, color: GRAY, marginBottom: 12 }}>PAYMENT INFORMATION</Text>
            {paymentRows.map((r, i) => (
              <View key={i} style={{ flexDirection: "row", marginBottom: 7 }}>
                <Text style={{ fontSize: 10, color: GRAY, width: 110 }}>{r.label}</Text>
                <Text style={{ fontSize: 10, flex: 1 }}>{r.value}</Text>
              </View>
            ))}
          </View>

          <View style={{ marginBottom: 0 }}>
            <Text style={{ fontSize: 10, letterSpacing: 0.5, marginBottom: 5 }}>DISCLAIMER</Text>
            {(disclaimer || "").split("\n").filter(Boolean).map((line, i) => (
              <Text key={i} style={{ fontSize: 9, color: GRAY, lineHeight: 1.5 }}>{line}</Text>
            ))}
          </View>

          <View style={{ marginTop: "auto", borderTopWidth: 1, borderTopColor: BORDER, paddingTop: 10, flexDirection: "row", justifyContent: "space-between" }}>
            <View>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 3 }}>
                <Icon paths={ICONS.globe} />
                <Text style={{ fontSize: 8, color: GRAY }}>verajewels.com</Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Icon paths={ICONS.ig} />
                <Text style={{ fontSize: 8, color: GRAY }}>vera.jewels</Text>
              </View>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 3 }}>
                <Icon paths={ICONS.phone} />
                <Text style={{ fontSize: 8, color: GRAY }}>{process.env.CONTACT_PHONE || ""}</Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Icon paths={ICONS.mail} />
                <Text style={{ fontSize: 8, color: GRAY }}>hello@verajewels.com</Text>
              </View>
            </View>
          </View>

        </View>
      </Page>
    </Document>
  );
}

function cleanDesc(text) {
  return (text ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/\r/g, "").replace(/\\n/g, "\n").trim();
}

const DEFAULT_DISCLAIMER = "The weight of the stones and gold is an average value provided for reference purposes only.\nGold weight, Gems Values, and appearance may vary in the delivered piece.";

export async function buildInvoicePdf(order, items, { isRepair = false, disclaimer = DEFAULT_DISCLAIMER } = {}) {
  const cleanedItems = items.map((i) => ({ ...i, description: cleanDesc(i.description) }));
  const [imageSrcs, logoSrc] = await Promise.all([
    Promise.all(cleanedItems.map((i) => loadProductImageSrc(i.image ?? i.imageUrl ?? null))),
    loadLogo(),
  ]);
  return renderToBuffer(<InvoiceDoc order={order} items={cleanedItems} imageSrcs={imageSrcs} logoSrc={logoSrc} isRepair={isRepair} disclaimer={disclaimer} />);
}
