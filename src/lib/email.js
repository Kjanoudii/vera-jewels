import { Resend } from "resend";
import { buildInvoicePdf } from "./invoicePdf";
import prisma from "./db";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.RESEND_FROM_EMAIL || "hello@verajewels.com";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@verajewels.com";

function fmt(amount) {
  return amount.toLocaleString("en-KW", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

function buildInvoiceHtml({ order, items }) {
  const address = order.deliveryAddress ?? {};
  const invoiceDate = new Date(order.createdAt).toLocaleDateString("en-KW", {
    day: "numeric", month: "long", year: "numeric",
  });

  const addressLines = [
    order.customerName,
    address.area,
    address.street && `Street ${address.street}`,
    address.block && `Block ${address.block}`,
    address.governorate,
    order.customerEmail,
    order.customerPhone,
  ].filter(Boolean);

  const itemRows = items.map((item) => `
    <tr style="border-bottom:1px solid #e8e0d6;">
      <td style="padding:14px 10px;font-size:13px;color:#555;font-family:Arial,sans-serif;vertical-align:top;">-</td>
      <td style="padding:14px 10px;font-size:13px;color:#2d2d2d;font-family:Arial,sans-serif;vertical-align:top;">${item.productName}</td>
      <td style="padding:14px 10px;font-size:13px;color:#2d2d2d;text-align:center;font-family:Arial,sans-serif;vertical-align:top;">${item.quantity}</td>
      <td style="padding:14px 10px;font-size:13px;color:#2d2d2d;text-align:right;font-family:Arial,sans-serif;vertical-align:top;">${fmt(item.price)} KD</td>
      <td style="padding:14px 10px;font-size:13px;color:#2d2d2d;text-align:right;font-family:Arial,sans-serif;vertical-align:top;">${fmt(item.price * item.quantity)} KD</td>
    </tr>
  `).join("");

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:700px;margin:0 auto;">
  <tr><td colspan="2" style="border-top:1px solid #2D4138;padding-bottom:24px;"></td></tr>
  <tr>
    <td style="width:50%;vertical-align:top;padding-bottom:32px;">
      ${addressLines.map((line) => `<p style="margin:0 0 4px;font-size:13px;color:#333;line-height:1.6;">${line}</p>`).join("")}
    </td>
    <td style="width:50%;vertical-align:top;text-align:right;padding-bottom:32px;">
      <p style="margin:0 0 2px;font-size:20px;font-weight:bold;color:#2d2d2d;letter-spacing:2px;">INVOICE</p>
      <p style="margin:0 0 2px;font-size:13px;color:#333;">verajewels.com</p>
      <p style="margin:0 0 2px;font-size:13px;color:#333;">hello@verajewels.com</p>
      <table cellpadding="0" cellspacing="0" style="margin-left:auto;">
        <tr>
          <td style="font-size:13px;color:#333;padding-right:16px;padding-bottom:4px;">Invoice Number:</td>
          <td style="font-size:13px;color:#333;padding-bottom:4px;">${order.invoiceNumber ?? order.orderNumber}</td>
        </tr>
        <tr>
          <td style="font-size:13px;color:#333;padding-right:16px;padding-bottom:4px;">Invoice Date:</td>
          <td style="font-size:13px;color:#333;padding-bottom:4px;">${invoiceDate}</td>
        </tr>
        <tr>
          <td style="font-size:13px;color:#333;padding-right:16px;padding-bottom:4px;">Order Number:</td>
          <td style="font-size:13px;color:#333;padding-bottom:4px;">${order.orderNumber}</td>
        </tr>
      </table>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #2D4138;">
        <thead>
          <tr style="border-bottom:1px solid #2D4138;">
            <th style="padding:10px;font-size:12px;font-weight:normal;color:#555;text-align:left;border-bottom:1px solid #2D4138;">SKU</th>
            <th style="padding:10px;font-size:12px;font-weight:normal;color:#555;text-align:left;border-bottom:1px solid #2D4138;">Product</th>
            <th style="padding:10px;font-size:12px;font-weight:normal;color:#555;text-align:center;border-bottom:1px solid #2D4138;">Qty</th>
            <th style="padding:10px;font-size:12px;font-weight:normal;color:#555;text-align:right;border-bottom:1px solid #2D4138;">Price</th>
            <th style="padding:10px;font-size:12px;font-weight:normal;color:#555;text-align:right;border-bottom:1px solid #2D4138;">Total</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>
    </td>
  </tr>
  <tr>
    <td colspan="2" style="padding-top:32px;padding-bottom:24px;">
      ${order.notes ? `<p style="margin:0 0 4px;font-size:13px;font-weight:bold;color:#2d2d2d;">Customer Notes</p><p style="margin:0 0 20px;font-size:13px;color:#555;">${order.notes}</p>` : ""}
      <p style="margin:0 0 4px;font-size:13px;font-weight:bold;color:#2d2d2d;letter-spacing:1px;">DISCLAIMER</p>
      <p style="margin:0 0 4px;font-size:13px;color:#555;">The weight of stones and gold is an average value provided for reference only.</p>
      <p style="margin:0;font-size:13px;color:#555;">Gold weight, gem values, and appearance may vary in the delivered piece.</p>
    </td>
  </tr>
  <tr>
    <td style="padding-bottom:24px;"></td>
    <td style="padding-bottom:24px;">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr><td style="font-size:13px;color:#555;padding:6px 0;">Subtotal</td><td style="font-size:13px;color:#2d2d2d;text-align:right;padding:6px 0;">${fmt(order.total)} KD</td></tr>
        <tr><td style="font-size:13px;color:#555;padding:6px 0;">Discount</td><td style="font-size:13px;color:#2d2d2d;text-align:right;padding:6px 0;">0.000 KD</td></tr>
        <tr><td style="font-size:13px;color:#555;padding:6px 0;">Shipping</td><td style="font-size:13px;color:#2d2d2d;text-align:right;padding:6px 0;">0.000 KD</td></tr>
        <tr style="background:#2D4138;">
          <td style="font-size:13px;color:#ffffff;padding:10px 8px;font-weight:bold;">Total</td>
          <td style="font-size:13px;color:#ffffff;text-align:right;padding:10px 8px;font-weight:bold;">${fmt(order.total)} KD</td>
        </tr>
      </table>
    </td>
  </tr>
  <tr>
    <td colspan="2" style="border-top:1px solid #e8e0d6;padding-top:16px;">
      <p style="margin:0;font-size:13px;color:#555;">Payment Methods: KNET, VISA, MASTERCARD</p>
    </td>
  </tr>
</table>
</body>
</html>`;
}

export async function sendOrderConfirmationEmail(order, items) {
  if (!order.customerEmail) return;
  const disclaimerSetting = await prisma.siteSettings.findUnique({ where: { key: "disclaimer" } }).catch(() => null);
  const disclaimer = order.disclaimer || disclaimerSetting?.value || undefined;
  const pdfBuffer = await buildInvoicePdf(order, items, { disclaimer });
  await resend.emails.send({
    from: FROM,
    to: order.customerEmail,
    subject: `Invoice - ${order.orderNumber}`,
    html: buildInvoiceHtml({ order, items }),
    attachments: [{ filename: `invoice-${order.orderNumber}.pdf`, content: pdfBuffer }],
  });
}

export async function sendCartAbandonmentEmail({ email, name, items }) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const first = name?.split(" ")[0] || "there";
  const fmtLocal = (n) => Number(n).toLocaleString("en-KW", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const itemRows = items.map((i) => `
    <tr>
      <td style="padding:12px 0;border-bottom:1px solid #e8e0d6;font-size:14px;color:#2d2d2d;font-family:Arial,sans-serif;">
        ${i.productName}${i.quantity > 1 ? ` x${i.quantity}` : ""}
      </td>
      <td style="padding:12px 0;border-bottom:1px solid #e8e0d6;font-size:14px;color:#2d2d2d;text-align:right;font-family:Arial,sans-serif;">
        ${fmtLocal(i.price * i.quantity)} KD
      </td>
    </tr>
  `).join("");

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f9f7f4;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0">
  <tr><td align="center" style="padding:40px 20px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e8e0d6;">
      <tr><td style="background:#2D4138;padding:20px 40px;text-align:center;border-bottom:3px solid #2D4138;">
        <p style="margin:0;font-size:13px;letter-spacing:3px;color:#ffffff;text-transform:uppercase;">Véra Jewels</p>
      </td></tr>
      <tr><td style="padding:40px 40px 32px;">
        <p style="margin:0 0 8px;font-size:22px;color:#2d2d2d;font-weight:normal;">Hi ${first},</p>
        <p style="margin:0 0 28px;font-size:14px;color:#888;line-height:1.7;">You left something beautiful in your cart.</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e8e0d6;margin-bottom:16px;"><tbody>${itemRows}</tbody></table>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:32px;">
          <tr>
            <td style="font-size:13px;color:#888;padding:8px 0;">Total</td>
            <td style="font-size:15px;color:#2d2d2d;font-weight:bold;text-align:right;padding:8px 0;">${fmtLocal(total)} KD</td>
          </tr>
        </table>
        <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
          <a href="${baseUrl}/cart" style="display:inline-block;background:#2D4138;color:#ffffff;font-size:11px;letter-spacing:3px;text-transform:uppercase;text-decoration:none;padding:14px 36px;">Return to Cart</a>
        </td></tr></table>
      </td></tr>
      <tr><td style="border-top:1px solid #e8e0d6;padding:20px 40px;text-align:center;">
        <p style="margin:0;font-size:11px;color:#bbb;letter-spacing:1px;">verajewels.com</p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;

  await resend.emails.send({ from: FROM, to: email, subject: `${first}, you left something behind`, html });
}

export async function scheduleCartAbandonmentEmail() { return null; }
export async function cancelScheduledEmail() {}

export async function sendAdminNotification({ subject, html }) {
  await resend.emails.send({ from: FROM, to: ADMIN_EMAIL, subject, html });
}

export async function sendInquiryEmails({ name, phone, email, budget, preferredTime, goldColor, notes }) {
  const adminHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f9f7f4;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 20px;">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e8e0d6;">
<tr><td style="background:#2D4138;padding:28px 40px;text-align:center;">
<p style="margin:0;font-size:11px;letter-spacing:4px;color:#ffffff;text-transform:uppercase;">New Bespoke Inquiry</p>
</td></tr>
<tr><td style="padding:32px 40px;">
<table width="100%" cellpadding="0" cellspacing="0">
${[["Name", name],["Phone", phone],["Email", email || "-"],["Budget", budget],["Preferred Time", preferredTime],goldColor ? ["Gold Color", goldColor] : null,notes ? ["Notes", notes] : null].filter(Boolean).map(([label, value]) => `
<tr><td style="font-size:12px;color:#999;letter-spacing:1px;text-transform:uppercase;padding:8px 0;width:40%;vertical-align:top;">${label}</td>
<td style="font-size:14px;color:#2d2d2d;padding:8px 0;">${value}</td></tr>`).join("")}
</table></td></tr>
<tr><td style="border-top:1px solid #e8e0d6;padding:16px 40px;text-align:center;">
<p style="margin:0;font-size:11px;color:#bbb;">verajewels.com</p>
</td></tr></table></td></tr></table></body></html>`;

  const promises = [resend.emails.send({ from: FROM, to: ADMIN_EMAIL, subject: `New Bespoke Inquiry - ${name}`, html: adminHtml })];

  if (email) {
    const customerHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f9f7f4;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 20px;">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e8e0d6;">
<tr><td style="background:#2D4138;padding:28px 40px;text-align:center;">
<p style="margin:0;font-size:11px;letter-spacing:4px;color:#ffffff;text-transform:uppercase;">Vera Jewels</p>
</td></tr>
<tr><td style="padding:40px;">
<p style="margin:0 0 12px;font-size:20px;color:#2d2d2d;font-weight:normal;">Thank you, ${name.split(" ")[0]}.</p>
<p style="margin:0 0 24px;font-size:14px;color:#555;line-height:1.7;">
We've received your bespoke inquiry and will be in touch at <strong>${phone}</strong>${preferredTime ? ` during your preferred time (${preferredTime})` : ""}.
</p>
<p style="margin:0;font-size:13px;color:#999;line-height:1.7;">
Questions? Email us at <a href="mailto:hello@verajewels.com" style="color:#2D4138;">hello@verajewels.com</a>.
</p>
</td></tr>
<tr><td style="border-top:1px solid #e8e0d6;padding:16px 40px;text-align:center;">
<p style="margin:0;font-size:11px;color:#bbb;">verajewels.com</p>
</td></tr></table></td></tr></table></body></html>`;
    promises.push(resend.emails.send({ from: FROM, to: email, subject: "We received your inquiry - Vera Jewels", html: customerHtml }));
  }

  await Promise.all(promises).catch((err) => console.error("Inquiry emails failed:", err));
}

export async function sendBirthdayVoucherEmail({ name, email, code }) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const first = name?.split(" ")[0] || "there";
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f9f7f4;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 20px;">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e8e0d6;">
<tr><td style="background:#2D4138;padding:28px 40px;text-align:center;">
<p style="margin:0;font-size:11px;letter-spacing:4px;color:#ffffff;text-transform:uppercase;">Vera Jewels</p>
</td></tr>
<tr><td style="padding:40px 40px 32px;">
<p style="margin:0 0 8px;font-size:22px;color:#2d2d2d;font-weight:normal;">Happy Birthday, ${first}.</p>
<p style="margin:0 0 28px;font-size:14px;color:#888;line-height:1.7;">Here's a 5% voucher for your next order, valid for 30 days.</p>
<p style="margin:0 0 10px;font-size:11px;letter-spacing:3px;color:#999;text-transform:uppercase;">Your birthday voucher</p>
<div style="background:#f9f7f4;border:1px solid #e8e0d6;padding:20px;text-align:center;margin-bottom:24px;">
<p style="margin:0;font-size:26px;letter-spacing:6px;color:#2D4138;font-weight:bold;">${code}</p>
</div>
<p style="margin:0 0 32px;font-size:13px;color:#555;text-align:center;">5% off your next order - expires in 30 days</p>
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<a href="${baseUrl}" style="display:inline-block;background:#2D4138;color:#ffffff;font-size:11px;letter-spacing:3px;text-transform:uppercase;text-decoration:none;padding:14px 36px;">Shop Now</a>
</td></tr></table>
</td></tr>
<tr><td style="border-top:1px solid #e8e0d6;padding:20px 40px;text-align:center;">
<p style="margin:0;font-size:11px;color:#bbb;letter-spacing:1px;">verajewels.com</p>
</td></tr></table></td></tr></table></body></html>`;
  await resend.emails.send({ from: FROM, to: email, subject: `Happy Birthday, ${first} - a gift from Vera Jewels`, html });
}

export async function sendVerificationEmail({ name, email, token }) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const verifyUrl = `${baseUrl}/api/auth/verify?token=${token}`;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f9f7f4;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 20px;">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="background:#2D4138;padding:32px 40px;text-align:center;">
<p style="margin:0;color:#ffffff;font-size:22px;font-weight:300;letter-spacing:2px;">VERA JEWELS</p>
</td></tr>
<tr><td style="background:#ffffff;padding:40px;">
<p style="font-size:16px;color:#2d2d2d;margin:0 0 12px;">Hi ${name},</p>
<p style="font-size:14px;color:#555;line-height:1.7;margin:0 0 28px;">Please verify your email address to complete registration.</p>
<div style="text-align:center;margin:0 0 28px;">
<a href="${verifyUrl}" style="display:inline-block;background:#2D4138;color:#ffffff;text-decoration:none;font-size:12px;letter-spacing:2px;text-transform:uppercase;padding:14px 32px;">Verify Email Address</a>
</div>
<p style="font-size:12px;color:#999;line-height:1.6;margin:0;">This link expires in 24 hours.</p>
</td></tr>
<tr><td style="background:#f9f7f4;padding:20px 40px;text-align:center;">
<p style="font-size:11px;color:#aaa;margin:0;">Vera Jewels - verajewels.com</p>
</td></tr></table></td></tr></table></body></html>`;
  await resend.emails.send({ from: FROM, to: email, subject: "Verify your Vera Jewels account", html });
}

export async function sendGiftCardEmail({ recipientEmail, senderName, message, code, amount, currency = "KD" }) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f9f7f4;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:40px 20px;">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e8e0d6;">
<tr><td style="background:#2D4138;padding:28px 40px;text-align:center;">
<p style="margin:0;font-size:11px;letter-spacing:4px;color:#ffffff;text-transform:uppercase;">Vera Jewels</p>
</td></tr>
<tr><td style="padding:40px 40px 32px;">
<p style="margin:0 0 8px;font-size:22px;color:#2d2d2d;font-weight:normal;letter-spacing:1px;">A gift for you</p>
<p style="margin:0 0 24px;font-size:14px;color:#888;">${senderName} sent you a Vera Jewels gift card.</p>
${message ? `<div style="border-left:2px solid #2D4138;padding:12px 16px;margin-bottom:28px;background:#f9f7f4;"><p style="margin:0;font-size:14px;color:#555;font-style:italic;line-height:1.7;">"${message}"</p></div>` : ""}
<p style="margin:0 0 10px;font-size:11px;letter-spacing:3px;color:#999;text-transform:uppercase;">Your gift card code</p>
<div style="background:#f9f7f4;border:1px solid #e8e0d6;padding:20px;text-align:center;margin-bottom:24px;">
<p style="margin:0;font-size:26px;letter-spacing:6px;color:#2D4138;font-weight:bold;">${code}</p>
</div>
<p style="margin:0 0 32px;font-size:13px;color:#555;text-align:center;">Value: <strong>${amount.toLocaleString("en-KW", { minimumFractionDigits: 3 })} ${currency}</strong></p>
<p style="margin:0;font-size:13px;color:#555;text-align:center;">Enter this code at checkout on <a href="${baseUrl}" style="color:#2D4138;">verajewels.com</a></p>
</td></tr>
<tr><td style="border-top:1px solid #e8e0d6;padding:20px 40px;text-align:center;">
<p style="margin:0;font-size:11px;color:#bbb;letter-spacing:1px;">verajewels.com</p>
</td></tr></table></td></tr></table></body></html>`;
  await resend.emails.send({ from: FROM, to: recipientEmail, subject: `${senderName} sent you a Vera Jewels gift card`, html });
}
