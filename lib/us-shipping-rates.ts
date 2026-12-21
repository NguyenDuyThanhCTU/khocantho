import { getShippingRateRows } from "./shipping-rate-data";

export async function getUsShippingRates() {
  try {
    const rates = await getShippingRateRows();
    return rates.flatMap((source) => {
      const row = Object.fromEntries(Object.entries(source).map(([key, value]) => [key, value?.trim()]));
      const { id, name } = row;
      return id?.startsWith("USA_") && name ? [{ id, name, row }] : [];
    });
  } catch (error) {
    console.warn("Không tải được bảng cước Mỹ", error);
    return [];
  }
}

export type UsShippingRates = Awaited<ReturnType<typeof getUsShippingRates>>;
