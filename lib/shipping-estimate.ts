export const SHIPPING_CALCULATOR_CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vS7AEgKZDjgti2wnTg5yJJ-_vj5wTsxALNjjb_Nxcb8lwW9vkOdc7wrtMPlUIMxpg/pub?gid=2130172263&single=true&output=csv";

export type ShippingRateRow = Record<string, string | undefined>;

function parseCurrency(value: string | undefined) {
  return value ? parseInt(String(value).replace(/\./g, "").trim(), 10) : 0;
}

export function calculateShippingEstimate(
  config: ShippingRateRow,
  { actualWeight, length, width, height }: {
    actualWeight: number;
    length: number;
    width: number;
    height: number;
  },
) {
  const divisor = Number(config.divisor) || 5000;
  const volumetricWeight = (length * width * height) / divisor;
  const chargeableWeight = Math.max(1, Math.ceil(Math.max(actualWeight, volumetricWeight) * 2) / 2);

  function tierRate(tier: number) {
    const min = config[`t${tier}_min`];
    const max = config[`t${tier}_max`];
    const rate = config[`t${tier}_rate`];
    if (!min || !rate) return null;
    return chargeableWeight >= Number(min) && chargeableWeight <= (max ? Number(max) : Infinity)
      ? parseCurrency(rate)
      : null;
  }

  const appliedTierRate = tierRate(1) || tierRate(2) || tierRate(3) || tierRate(4);
  let price: number;
  if (appliedTierRate !== null) {
    price = chargeableWeight * appliedTierRate;
  } else if (Number.isInteger(chargeableWeight)) {
    price = parseCurrency(config[`kg_${chargeableWeight}`]);
  } else {
    const lower = parseCurrency(config[`kg_${Math.floor(chargeableWeight)}`]);
    const upper = parseCurrency(config[`kg_${Math.ceil(chargeableWeight)}`]);
    price = (lower + upper) / 2;
  }

  return { price, chargeableWeight, actualWeight, volumetricWeight };
}
