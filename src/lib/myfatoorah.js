const BASE = process.env.MYFATOORAH_BASE_URL;
const KEY = process.env.MYFATOORAH_API_KEY;

const authHeaders = {
  Authorization: `Bearer ${KEY}`,
  "Content-Type": "application/json",
};

export async function getPaymentMethods(amount) {
  const res = await fetch(`${BASE}/v2/InitiatePayment`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ InvoiceAmount: amount, CurrencyIso: "KWD" }),
  });
  const data = await res.json();
  if (!data?.IsSuccess) throw new Error(data?.Message || "InitiatePayment failed");
  return data.Data.PaymentMethods;
}

export async function sendPayment({ orderNumber, amount, customerName, customerEmail, customerMobile, callbackUrl, errorUrl, items, discount }) {
  const invoiceItems = items.map((i) => ({
    ItemName: i.productName,
    Quantity: i.quantity,
    UnitPrice: parseFloat(parseFloat(i.price).toFixed(3)),
  }));
  if (discount) {
    invoiceItems.push({ ItemName: "Voucher Discount", Quantity: 1, UnitPrice: parseFloat((-discount).toFixed(3)) });
  }
  const payload = {
    NotificationOption: "LNK",
    CustomerName: customerName || "Customer",
    DisplayCurrencyIso: "KWD",
    MobileCountryCode: "+965",
    CustomerMobile: customerMobile,
    CustomerEmail: customerEmail || "noreply@verajewels.com",
    InvoiceValue: parseFloat(amount.toFixed(3)),
    CallBackUrl: callbackUrl,
    ErrorUrl: errorUrl,
    Language: "en",
    CustomerReference: orderNumber,
    InvoiceItems: invoiceItems,
  };
  console.log("MyFatoorah SendPayment payload:", JSON.stringify(payload, null, 2));
  const res = await fetch(`${BASE}/v2/SendPayment`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function executePayment({ paymentMethodId, orderNumber, amount, customerName, customerEmail, customerMobile, callbackUrl, errorUrl, items, discount }) {
  const invoiceItems = items.map((i) => ({
    ItemName: i.productName,
    Quantity: i.quantity,
    UnitPrice: parseFloat(parseFloat(i.price).toFixed(3)),
  }));
  if (discount) {
    invoiceItems.push({ ItemName: "Voucher Discount", Quantity: 1, UnitPrice: parseFloat((-discount).toFixed(3)) });
  }
  const payload = {
    PaymentMethodId: paymentMethodId,
    CustomerName: customerName || "Customer",
    DisplayCurrencyIso: "KWD",
    MobileCountryCode: "+965",
    CustomerMobile: customerMobile,
    CustomerEmail: customerEmail || "noreply@verajewels.com",
    InvoiceValue: parseFloat(amount.toFixed(3)),
    CallBackUrl: callbackUrl,
    ErrorUrl: errorUrl,
    Language: "en",
    CustomerReference: orderNumber,
    InvoiceItems: invoiceItems,
  };
  console.log("MyFatoorah ExecutePayment payload:", JSON.stringify(payload, null, 2));
  const res = await fetch(`${BASE}/v2/ExecutePayment`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function getPaymentStatus(paymentId) {
  const res = await fetch(`${BASE}/v2/GetPaymentStatus`, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({ Key: String(paymentId), KeyType: "PaymentId" }),
  });
  return res.json();
}
