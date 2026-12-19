import prisma from "@/lib/db";
import { sendGiftCardEmail } from "@/lib/email";

function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const seg = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `GV-${seg()}-${seg()}`;
}

export async function generateUniqueCode() {
  for (let i = 0; i < 10; i++) {
    const code = makeCode();
    const exists = await prisma.voucher.findUnique({ where: { code } });
    if (!exists) return code;
  }
  throw new Error("Could not generate unique gift card code");
}

// Called in payment/initiate — stages gift card records before payment
export async function stageGiftCards(orderId, cartItems, buyerName) {
  console.log("[GiftCard] stageGiftCards called, orderId:", orderId, "items:", cartItems.length);
  for (const item of cartItems) {
    console.log("[GiftCard] item selectedAddons:", JSON.stringify(item.selectedAddons));
    const recipientEmail = item.selectedAddons?.To;
    if (!recipientEmail || !recipientEmail.includes("@")) {
      console.log("[GiftCard] skipping item — no valid recipient email, To:", recipientEmail);
      continue;
    }

    const code = await generateUniqueCode();
    console.log("[GiftCard] staging gift card code:", code, "for:", recipientEmail);
    await prisma.voucher.create({
      data: {
        code,
        type: "gift_card",
        value: item.price,
        recipientEmail,
        senderName: item.selectedAddons?.From || (buyerName?.includes("@") ? "A friend" : buyerName) || "A friend",
        message: item.selectedAddons?.Message || null,
        orderId,
      },
    });
    console.log("[GiftCard] voucher record created");
  }
}

// Called in callback page — sends emails after payment confirmed
export async function sendStagedGiftCards(orderId) {
  console.log("[GiftCard] sendStagedGiftCards called, orderId:", orderId);
  const vouchers = await prisma.voucher.findMany({
    where: { orderId, type: "gift_card" },
  });

  console.log("[GiftCard] found", vouchers.length, "staged gift cards");
  if (!vouchers.length) return;

  for (const voucher of vouchers) {
    console.log("[GiftCard] sending email to:", voucher.recipientEmail, "code:", voucher.code);
    await sendGiftCardEmail({
      recipientEmail: voucher.recipientEmail,
      senderName: voucher.senderName,
      message: voucher.message,
      code: voucher.code,
      amount: voucher.value,
      currency: "KD",
    }).catch((err) => console.error("[GiftCard] email failed:", err));
    console.log("[GiftCard] email sent to:", voucher.recipientEmail);
  }
}
