import crypto from "crypto";

const BASE   = process.env.UPAYMENTS_BASE_URL || "https://sandboxapi.upayments.com";
const KEY    = process.env.UPAYMENTS_API_KEY;
const SECRET = process.env.UPAYMENTS_SECRET_KEY;

function signedHeaders(method, path, body = "") {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const payload   = timestamp + method.toUpperCase() + path + body;
  const signature = crypto.createHmac("sha256", SECRET).update(payload).digest("base64");
  return {
    Authorization: `Bearer ${KEY}`,
    "Content-Type": "application/json",
    "X-Timestamp":  timestamp,
    "X-Signature":  signature,
  };
}

export async function createCharge({
  orderNumber,
  amount,
  customerName,
  customerEmail,
  customerMobile,
  returnUrl,
  cancelUrl,
  items,
  discount,
}) {
  const products = items.map((i) => ({
    name: i.productName,
    description: i.productName,
    price: parseFloat(parseFloat(i.price).toFixed(3)),
    quantity: parseInt(i.quantity),
  }));

  if (discount) {
    products.push({
      name: "Voucher Discount",
      description: "Discount",
      price: parseFloat((-discount).toFixed(3)),
      quantity: 1,
    });
  }

  const payload = {
    products,
    order: {
      id: orderNumber,
      description: `Order ${orderNumber}`,
      currency: "KWD",
      amount: parseFloat(amount.toFixed(3)),
    },
    language: "en",
    reference: { id: orderNumber },
    customer: {
      uniqueId: orderNumber,
      name: customerName || "Customer",
      email: customerEmail || "noreply@verajewels.com",
      mobile: customerMobile,
    },
    returnUrl,
    cancelUrl,
    notificationUrl: returnUrl,
    customerExtraData: orderNumber,
  };

  const body = JSON.stringify(payload);
  const res = await fetch(`${BASE}/api/v1/charge`, {
    method: "POST",
    headers: signedHeaders("POST", "charge", body),
    body,
  });

  const data = await res.json();
  if (!data?.status) throw new Error(data?.message || "uPayments charge failed");
  // data.data.link = payment URL; track_id comes back as ?track_id= in the callback
  return data;
}

export async function checkPayment(trackId) {
  const res = await fetch(`${BASE}/get-payment-status/${trackId}`, {
    headers: signedHeaders("GET", `get-payment-status/${trackId}`, ""),
  });
  return res.json();
}
