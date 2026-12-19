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

export async function stageGiftCards(orderId, cartItems, buyerName) {
  for (const item of cartItems) {
    const recipientEmail = item.selectedAddons?.To;
    if (!recipientEmail || !recipientEmail.includes("@")) continue;
    const code = await generateUniqueCode();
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
  }
}

export async function sendStagedGiftCards(orderId) {
  const vouchers = await prisma.voucher.findMany({
    where: { orderId, type: "gift_card" },
  });
  if (!vouchers.length) return;
  for (const voucher of vouchers) {
    await sendGiftCardEmail({
      recipientEmail: voucher.recipientEmail,
      senderName: voucher.senderName,
      message: voucher.message,
      code: voucher.code,
      amount: voucher.value,
      currency: "KD",
    }).catch((err) => console.error("[GiftCard] email failed:", err));
  }
}
