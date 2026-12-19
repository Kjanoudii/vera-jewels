import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    methods: [
      { PaymentMethodId: "knet",   PaymentMethodAr: "كي نت",      PaymentMethodEn: "KNET" },
      { PaymentMethodId: "credit", PaymentMethodAr: "بطاقة ائتمان", PaymentMethodEn: "Credit Card" },
    ],
  });
}
