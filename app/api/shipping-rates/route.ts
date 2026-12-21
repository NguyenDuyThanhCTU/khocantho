import { NextResponse } from "next/server";
import Papa from "papaparse";
import { SHIPPING_CALCULATOR_CSV_URL, type ShippingRateRow } from "@/lib/shipping-estimate";

export const revalidate = 0;

export async function GET() {
  try {
    const response = await fetch(SHIPPING_CALCULATOR_CSV_URL, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error(`Google Sheets HTTP ${response.status}`);

    const { data, meta } = Papa.parse<ShippingRateRow>(await response.text(), {
      header: true,
      skipEmptyLines: true,
    });
    if (!meta.fields?.includes("id") || !meta.fields.includes("name")) {
      throw new Error("Thiếu cột tuyến gửi trong bảng cước");
    }

    const rates = data.filter((row) => row.id?.trim() && row.name?.trim());
    if (!rates.length) throw new Error("Bảng cước không có tuyến gửi");

    return NextResponse.json({ rates });
  } catch {
    return NextResponse.json(
      { message: "Chưa tải được bảng giá. Vui lòng thử lại." },
      { status: 503 },
    );
  }
}
