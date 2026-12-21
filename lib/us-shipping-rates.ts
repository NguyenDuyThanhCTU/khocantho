import Papa from "papaparse";
import { SHIPPING_CALCULATOR_CSV_URL, type ShippingRateRow } from "./shipping-estimate";

export async function getUsShippingRates() {
  try {
    const response = await fetch(SHIPPING_CALCULATOR_CSV_URL, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`Google Sheets HTTP ${response.status}`);
    const { data } = Papa.parse<ShippingRateRow>(await response.text(), {
      header: true,
      skipEmptyLines: "greedy",
      transform: (value) => value.trim(),
    });
    return data.flatMap((row) => {
      const { id, name } = row;
      return id?.startsWith("USA_") && name ? [{ id, name, row }] : [];
    });
  } catch (error) {
    console.warn("Không tải được bảng cước Mỹ", error);
    return [];
  }
}

export type UsShippingRates = Awaited<ReturnType<typeof getUsShippingRates>>;
