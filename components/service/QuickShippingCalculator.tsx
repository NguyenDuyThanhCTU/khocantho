"use client";

import { useState, type FormEvent } from "react";
import { Calculator } from "lucide-react";
import Link from "next/link";
import { calculateShippingEstimate } from "@/lib/shipping-estimate";
import type { UsShippingRates } from "@/lib/us-shipping-rates";

const numberFormat = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
const moneyFormat = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const dimensions = [
  { name: "length", label: "Dài" },
  { name: "width", label: "Rộng" },
  { name: "height", label: "Cao" },
];
const inputClass = "block min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 focus:border-blue-600 focus:outline focus:outline-2 focus:outline-blue-600";

export default function QuickShippingCalculator({ rates }: { rates: UsShippingRates }) {
  const [result, setResult] = useState<(ReturnType<typeof calculateShippingEstimate> & { dimensions?: string }) | null>(null);
  const [error, setError] = useState("");
  const [includeDimensions, setIncludeDimensions] = useState(false);

  function resetResult() {
    setResult(null);
    setError("");
  }

  function estimate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resetResult();
    const fields = new FormData(event.currentTarget);
    const route = rates.find((rate) => rate.id === fields.get("route"));
    if (!route) return;

    const actualWeight = Number(fields.get("weight"));
    const length = Number(fields.get("length"));
    const width = Number(fields.get("width"));
    const height = Number(fields.get("height"));
    if (!Number.isFinite(actualWeight) || actualWeight < 0) {
      setError("Cân nặng phải là số từ 0 trở lên.");
      return;
    }
    if (includeDimensions && [length, width, height].some((size) => !Number.isFinite(size) || size <= 0)) {
      setError("Nhập đủ chiều dài, chiều rộng và chiều cao lớn hơn 0.");
      return;
    }
    if (actualWeight === 0 && !includeDimensions) {
      setError("Nhập cân nặng hoặc thêm kích thước của kiện hàng.");
      return;
    }
    setResult({
      ...calculateShippingEstimate(route.row, { actualWeight, length, width, height }),
      dimensions: includeDimensions ? [length, width, height].join(" × ") : undefined,
    });
  }

  const hasPrice = result && Number.isFinite(result.price) && result.price > 0;
  const quoteQuery = new URLSearchParams({ route: "gui-hang-di-my" });
  if (result?.actualWeight) quoteQuery.set("weight", String(result.actualWeight));
  if (result?.dimensions) quoteQuery.set("dimensions", result.dimensions);
  const quoteHref = "/lien-he?" + quoteQuery + "#bao-gia";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-labelledby="quick-rate-title">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-50 text-brand-orange">
          <Calculator aria-hidden="true" className="h-5 w-5" />
        </span>
        <h2 id="quick-rate-title" className="text-xl font-extrabold text-slate-900">Công cụ tính giá nhanh</h2>
      </div>

      {rates.length ? (
        <form noValidate onSubmit={estimate} onChange={resetResult} className="space-y-3">
          <label className="block space-y-1.5 text-sm font-semibold text-slate-700">
            <span>Gói gửi đi Mỹ</span>
            <select name="route" className={inputClass}>
              {rates.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label className="block space-y-1.5 text-sm font-semibold text-slate-700">
            <span>Cân nặng thực tế (kg)</span>
            <input name="weight" type="number" inputMode="decimal" min="0" step="any" placeholder="Ví dụ 2,5" className={inputClass} />
          </label>

          <button
            type="button"
            aria-expanded={includeDimensions}
            aria-controls="quick-rate-dimensions"
            onClick={() => { setIncludeDimensions(!includeDimensions); resetResult(); }}
            className="text-sm font-semibold text-blue-700 underline underline-offset-4"
          >
            {includeDimensions ? "Bỏ kích thước kiện" : "Thêm kích thước kiện (không bắt buộc)"}
          </button>
          <fieldset id="quick-rate-dimensions" hidden={!includeDimensions} disabled={!includeDimensions}>
            <legend className="mb-2 text-sm font-semibold text-slate-700">Kích thước sau khi đóng gói (cm)</legend>
            <div className="grid grid-cols-3 gap-2">
              {dimensions.map(({ name, label }) => (
                <label key={name} className="min-w-0 space-y-1 text-sm text-slate-700">
                  <span>{label}</span>
                  <input name={name} type="number" inputMode="decimal" min="0.01" step="any" required className={inputClass} />
                </label>
              ))}
            </div>
          </fieldset>

          {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" className="min-h-11 w-full rounded-xl bg-brand-navy px-4 py-3 font-bold text-white hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy">
            Tính cước
          </button>

          <div aria-live="polite">
            {result && (
              <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                <p className="font-semibold">Cước ước tính</p>
                <p className="text-lg font-extrabold text-slate-900">{hasPrice ? moneyFormat.format(result.price) : "Mốc này cần báo giá trực tiếp"}</p>
                <p>Trọng lượng tính cước: <strong>{numberFormat.format(result.chargeableWeight)} kg</strong></p>
                {result.volumetricWeight > 0 && <p>Trọng lượng quy đổi: {numberFormat.format(result.volumetricWeight)} kg</p>}
                {hasPrice && <p className="text-slate-600">Cước chưa bao gồm phụ thu nếu có.</p>}
                <Link href={quoteHref} className="inline-flex min-h-11 items-center font-semibold text-blue-700 underline underline-offset-4">
                  Nhận báo giá chính xác
                </Link>
              </div>
            )}
          </div>
        </form>
      ) : (
        <div className="space-y-3 text-sm text-slate-700">
          <p>Chưa tải được bảng giá gửi Mỹ.</p>
          <Link href={quoteHref} className="font-semibold text-blue-700 underline underline-offset-4">Yêu cầu báo giá</Link>
        </div>
      )}
    </section>
  );
}
