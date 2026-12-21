import { NextResponse } from "next/server";
import { getShippingRateRows } from "@/lib/shipping-rate-data";

export const revalidate = 60;

export async function GET() {
  try {
    const rates = await getShippingRateRows();
    return NextResponse.json({ rates });
  } catch {
    return NextResponse.json(
      { message: "Chưa tải được bảng giá. Vui lòng thử lại." },
      { status: 503 },
    );
  }
}
