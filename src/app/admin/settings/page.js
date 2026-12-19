"use client";

export const dynamic = 'force-dynamic'


import { useState, useCallback } from "react";

export default function AdminSettings() {
  const [email, setEmail] = useState("demo@verajewels.com");
  const [status, setStatus] = useState(null);
  const [gcStatus, setGcStatus] = useState(null);
  const [vouchers, setVouchers] = useState(null);
  const [vouchersLoading, setVouchersLoading] = useState(false);
  const [resendingId, setResendingId] = useState(null);
  const [resendStatus, setResendStatus] = useState({});

  async function sendTestGiftCard() {
    setGcStatus("sending");
    try {
      const res = await fetch("/api/admin/test-gift-card", { method: "POST" });
      setGcStatus(res.ok ? "ok" : { error: "Failed" });
    } catch (err) {
      setGcStatus({ error: err.message });
    }
  }

  async function sendTestEmail() {
    setStatus("sending");
    try {
      const res = await fetch("/api/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.ok) {
        setStatus("ok");
      } else {
        setStatus({ error: data.error || "Unknown error" });
      }
    } catch (err) {
      setStatus({ error: err.message });
    }
  }

  async function resendGiftCard(voucherId) {
    setResendingId(voucherId);
    setResendStatus((prev) => ({ ...prev, [voucherId]: null }));
    try {
      const res = await fetch("/api/admin/gift-cards/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voucherId }),
      });
      const data = await res.json();
      setResendStatus((prev) => ({ ...prev, [voucherId]: res.ok ? "ok" : data.error || "Failed" }));
    } catch (err) {
      setResendStatus((prev) => ({ ...prev, [voucherId]: err.message }));
    } finally {
      setResendingId(null);
    }
  }

  async function loadVouchers() {
    setVouchersLoading(true);
    try {
      const res = await fetch("/api/admin/gift-cards");
      setVouchers(await res.json());
    } catch (err) {
      setVouchers({ error: err.message });
    } finally {
      setVouchersLoading(false);
    }
  }

  return (
    <div className="p-10 max-w-3xl">
      <h1 className="text-2xl font-light text-gray-800 mb-8">Settings</h1>

      <section className="border border-gray-200 rounded-lg p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-1">Test Invoice Email</h2>
        <p className="text-xs text-gray-400 mb-5">
          Sends a fake order invoice to the address below. Use this to verify the email template and Resend integration.
        </p>

        <label className="block text-xs font-medium text-gray-600 mb-1">Recipient email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setStatus(null); }}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm mb-4 focus:outline-none focus:border-gray-500"
        />

        <button
          onClick={sendTestEmail}
          disabled={status === "sending"}
          className="bg-topbar text-white text-sm px-5 py-2 rounded hover:bg-[#1f2e26] disabled:opacity-50 transition-colors"
        >
          {status === "sending" ? "Sending..." : "Send Test Invoice"}
        </button>

        {status === "ok" && (
          <p className="mt-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2">
            Email sent - check your inbox (and spam folder).
          </p>
        )}
        {status?.error && (
          <div className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
            <strong>Error:</strong> {status.error}
          </div>
        )}
      </section>

      <section className="border border-gray-200 rounded-lg p-6 mt-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-1">Test Gift Card Email</h2>
        <p className="text-xs text-gray-400 mb-5">
          Sends a sample gift card email to demo@verajewels.com. Use this to verify the gift card template.
        </p>

        <button
          onClick={sendTestGiftCard}
          disabled={gcStatus === "sending"}
          className="bg-topbar text-white text-sm px-5 py-2 rounded hover:bg-[#1f2e26] disabled:opacity-50 transition-colors"
        >
          {gcStatus === "sending" ? "Sending..." : "Send Test Gift Card"}
        </button>

        {gcStatus === "ok" && (
          <p className="mt-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2">
            Gift card email sent - check your inbox.
          </p>
        )}
        {gcStatus?.error && (
          <p className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
            Error: {gcStatus.error}
          </p>
        )}
      </section>

      <section className="border border-gray-200 rounded-lg p-6 mt-6">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm font-semibold text-gray-700">Gift Card Voucher Records</h2>
          <button
            onClick={loadVouchers}
            disabled={vouchersLoading}
            className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded transition-colors disabled:opacity-50"
          >
            {vouchersLoading ? "Loading..." : "Load"}
          </button>
        </div>
        <p className="text-xs text-gray-400 mb-4">Shows the last 20 gift_card voucher records in the database. Use this to verify staging is working.</p>

        {vouchers && !vouchers.error && (
          vouchers.length === 0 ? (
            <p className="text-sm text-gray-500">No gift card vouchers found in DB.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 pr-3 font-medium text-gray-600">ID</th>
                    <th className="text-left py-2 pr-3 font-medium text-gray-600">Code</th>
                    <th className="text-left py-2 pr-3 font-medium text-gray-600">Recipient</th>
                    <th className="text-left py-2 pr-3 font-medium text-gray-600">Sender</th>
                    <th className="text-left py-2 pr-3 font-medium text-gray-600">Value</th>
                    <th className="text-left py-2 pr-3 font-medium text-gray-600">OrderId</th>
                    <th className="text-left py-2 pr-3 font-medium text-gray-600">Created</th>
                    <th className="text-left py-2 font-medium text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {vouchers.map((v) => (
                    <tr key={v.id} className="border-b border-gray-100">
                      <td className="py-2 pr-3 text-gray-500">{v.id}</td>
                      <td className="py-2 pr-3 font-mono text-gray-800">{v.code}</td>
                      <td className="py-2 pr-3 text-gray-700">{v.recipientEmail ?? <span className="text-red-400">null</span>}</td>
                      <td className="py-2 pr-3 text-gray-700">{v.senderName ?? <span className="text-gray-400">-</span>}</td>
                      <td className="py-2 pr-3 text-gray-700">{v.value} KD</td>
                      <td className="py-2 pr-3 text-gray-700">{v.orderId ?? <span className="text-red-400">null</span>}</td>
                      <td className="py-2 pr-3 text-gray-500">{new Date(v.createdAt).toLocaleString()}</td>
                      <td className="py-2">
                        <button
                          onClick={() => resendGiftCard(v.id)}
                          disabled={resendingId === v.id || !v.recipientEmail}
                          className="text-xs bg-topbar text-white px-2 py-1 rounded hover:opacity-90 disabled:opacity-40 transition-opacity"
                        >
                          {resendingId === v.id ? "..." : "Resend"}
                        </button>
                        {resendStatus[v.id] === "ok" && <span className="ml-2 text-green-600">✓</span>}
                        {resendStatus[v.id] && resendStatus[v.id] !== "ok" && <span className="ml-2 text-red-500">{resendStatus[v.id]}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
        {vouchers?.error && (
          <p className="text-sm text-red-600">{vouchers.error}</p>
        )}
      </section>
    </div>
  );
}
