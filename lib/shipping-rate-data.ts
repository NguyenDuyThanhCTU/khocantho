import Papa from "papaparse";
import { DASHBOARD_CACHE_TAG, dashboardTags } from "./dashboard-cache";
import { SHIPPING_CALCULATOR_CSV_URL, type ShippingRateRow } from "./shipping-estimate";

export async function getShippingRateRows(): Promise<ShippingRateRow[]> {
  const response = await fetch(SHIPPING_CALCULATOR_CSV_URL, {
    next: { revalidate: 60, tags: [DASHBOARD_CACHE_TAG, dashboardTags.shippingRates] },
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

  return rates;
}
