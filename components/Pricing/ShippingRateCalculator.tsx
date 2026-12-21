"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, ChevronDown, Loader2 } from "lucide-react";
import { calculateShippingEstimate, type ShippingRateRow } from "@/lib/shipping-estimate";

const dimensions = [
  { name: "length", label: "Chiều dài", placeholder: "Ví dụ 40" },
  { name: "width", label: "Chiều rộng", placeholder: "Ví dụ 30" },
  { name: "height", label: "Chiều cao", placeholder: "Ví dụ 25" },
] as const;

type Field = "destination" | "route" | "weight" | (typeof dimensions)[number]["name"];
type FieldErrors = Partial<Record<Field, string>>;
type Estimate = ReturnType<typeof calculateShippingEstimate> & {
  destination: string;
  shippingPackage: string;
  dimensions?: string;
};
type DeliveryOption = { id: string; name: string; timing?: string; row: ShippingRateRow };

const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });
const kilograms = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
const control = "min-h-12 w-full min-w-0 rounded-xl border border-slate-400 bg-white px-3 py-2.5 text-base text-slate-900 placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 aria-[invalid=true]:border-red-600";
const primary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-navy px-4 py-3 text-base font-bold text-white hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy";

function getDestinations(rates: ShippingRateRow[]) {
  const destinations = new Map<string, DeliveryOption[]>();
  for (const row of rates) {
    if (!row.id || !row.name) continue;

    const [routeName, timing] = row.name.trim().split(/\s+(?=Từ\s)/i, 2);
    const variant = routeName.match(/^(.+?)\s+\(([^)]+)\)$/);
    const destination = (variant?.[1] ?? routeName).toLocaleLowerCase("vi-VN")
      .replace(/(^|\s)\p{L}/gu, (initial) => initial.toLocaleUpperCase("vi-VN"));
    const option = {
      id: row.id,
      name: (variant?.[2] ?? routeName).toLocaleLowerCase("vi-VN"),
      timing,
      row,
    };
    const existing = destinations.get(destination);
    if (existing) existing.push(option);
    else destinations.set(destination, [option]);
  }
  return destinations;
}

function parseDecimal(value: string) {
  if (!value) return 0;
  return /^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(value) ? Number(value.replace(",", ".")) : NaN;
}

function StepTitle({ step, children }: { step: number; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-lg font-extrabold leading-snug text-brand-navy">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sky-100 text-base">{step}</span>
      {children}
    </span>
  );
}

export default function ShippingRateCalculator() {
  const [rates, setRates] = useState<ShippingRateRow[]>([]);
  const [loadStatus, setLoadStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [destination, setDestination] = useState("");
  const [includeDimensions, setIncludeDimensions] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState<Estimate | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const destinations = useMemo(() => getDestinations(rates), [rates]);
  const options = destinations.get(destination) ?? [];

  useEffect(() => {
    const request = new AbortController();

    async function loadRates() {
      try {
        const response = await fetch("/api/shipping-rates", { signal: request.signal });
        if (!response.ok) throw new Error("Không tải được bảng cước");
        const { rates }: { rates: ShippingRateRow[] } = await response.json();
        if (!rates.length) throw new Error("Bảng cước đang trống");
        if (request.signal.aborted) return;
        setRates(rates);
        setLoadStatus("ready");
      } catch {
        if (!request.signal.aborted) setLoadStatus("error");
      }
    }

    void loadRates();
    return () => request.abort();
  }, [attempt]);

  useEffect(() => {
    if (!result || !window.matchMedia("(max-width: 1023px)").matches) return;

    const heading = resultHeading.current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start" });
  }, [result]);

  function estimate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const option = options.length === 1 ? options[0] : options.find((item) => item.id === fields.get("route"));
    const read = (name: Field) => String(fields.get(name) ?? "").trim();
    const weight = parseDecimal(read("weight"));
    const sizes = dimensions.map(({ name }) => read(name));
    const [length, width, height] = sizes.map(parseDecimal);
    const needsDimensions = includeDimensions && (sizes.some(Boolean) || weight === 0);
    const nextErrors: FieldErrors = {};

    if (!destination) nextErrors.destination = "Hãy chọn nơi bạn muốn gửi hàng đến.";
    else if (!option) nextErrors.route = "Hãy chọn một gói gửi hàng.";

    if (!Number.isFinite(weight * 2)) {
      nextErrors.weight = "Nhập cân nặng hợp lệ, ví dụ 2,5.";
    } else if (weight === 0 && !includeDimensions) {
      nextErrors.weight = "Nhập cân nặng hoặc chọn Thêm kích thước kiện hàng.";
    }

    if (needsDimensions) {
      dimensions.forEach(({ name, label }, index) => {
        const size = parseDecimal(sizes[index]);
        if (!sizes[index]) {
          nextErrors[name] = `Bạn còn thiếu ${label.toLocaleLowerCase("vi-VN")}.`;
        } else if (!Number.isFinite(size) || size <= 0) {
          nextErrors[name] = `Nhập ${label.toLocaleLowerCase("vi-VN")} lớn hơn 0.`;
        }
      });
      if (!Number.isFinite(length * width * height)) {
        nextErrors.length ??= "Kích thước vượt phạm vi tính cước.";
      }
    }

    setErrors(nextErrors);
    setResult(null);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      form.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }
    if (!option) return;

    setResult({
      ...calculateShippingEstimate(option.row, { actualWeight: weight, length, width, height }),
      destination,
      shippingPackage: option.name.charAt(0).toLocaleUpperCase("vi-VN") + option.name.slice(1),
      dimensions: needsDimensions ? [length, width, height].join(" × ") : undefined,
    });
  }

  const quote = new URLSearchParams();
  if (result) {
    quote.set("destination", result.destination);
    quote.set("package", result.shippingPackage);
    if (result.actualWeight) quote.set("weight", String(result.actualWeight));
    if (result.dimensions) quote.set("dimensions", result.dimensions);
  }
  const quoteHref = quote.size ? `/lien-he?${quote}#bao-gia` : "/lien-he#bao-gia";
  const hasPrice = result && Number.isFinite(result.price) && result.price > 0;

  if (loadStatus !== "ready") {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" aria-label="Bảng giá vận chuyển">
        {loadStatus === "loading" ? (
          <p role="status" className="flex items-center gap-2 font-semibold text-slate-700">
            <Loader2 aria-hidden="true" className="h-5 w-5 motion-safe:animate-spin" />
            Đang tải bảng giá…
          </p>
        ) : (
          <div className="space-y-3">
            <p role="alert" className="font-semibold text-slate-800">Chưa tải được bảng giá.</p>
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" className={primary} onClick={() => {
                setLoadStatus("loading");
                setAttempt((previous) => previous + 1);
              }}>
                Thử lại
              </button>
              <Link href={quoteHref} className="inline-flex min-h-12 items-center font-bold text-brand-navy underline underline-offset-4">Nhận báo giá</Link>
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <form
        noValidate
        onSubmit={estimate}
        onChange={(event) => {
          const name = (event.target as HTMLInputElement).name as Field;
          if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
          setResult(null);
        }}
        aria-label="Tra cứu cước gửi hàng"
        className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="space-y-3">
          <label htmlFor="rate-destination"><StepTitle step={1}>Bạn muốn gửi hàng đi đâu?</StepTitle></label>
          <select
            id="rate-destination"
            name="destination"
            value={destination}
            onChange={(event) => {
              setDestination(event.target.value);
              setErrors((previous) => ({ ...previous, destination: undefined, route: undefined }));
            }}
            aria-invalid={Boolean(errors.destination)}
            aria-describedby={errors.destination ? "rate-destination-error" : undefined}
            className={control}
          >
            <option value="">Chọn quốc gia hoặc khu vực</option>
            {[...destinations.keys()].map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          {errors.destination && <p id="rate-destination-error" className="text-sm font-medium text-red-700">{errors.destination}</p>}

          {options.length > 1 && (
            <fieldset key={destination} aria-describedby={errors.route ? "rate-route-error" : undefined}>
              <legend className="mb-2 text-sm font-bold">Chọn gói gửi hàng</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {options.map((option) => (
                  <label key={option.id} className="flex min-h-12 min-w-0 cursor-pointer items-center gap-2.5 rounded-xl border border-slate-300 px-3 py-2.5 has-[:checked]:border-brand-navy has-[:checked]:bg-sky-50">
                    <input
                      type="radio"
                      name="route"
                      value={option.id}
                      aria-describedby={errors.route ? "rate-route-error" : undefined}
                      className="h-5 w-5 shrink-0 accent-brand-navy"
                    />
                    <span className="min-w-0">
                      <span className="block font-bold first-letter:uppercase">{option.name}</span>
                      {option.timing && <span className="block text-sm text-slate-600">{option.timing}</span>}
                    </span>
                  </label>
                ))}
              </div>
              {errors.route && <p id="rate-route-error" className="mt-2 text-sm font-medium text-red-700">{errors.route}</p>}
            </fieldset>
          )}
          {options.length === 1 && options[0].timing && <p className="text-sm text-slate-600">{options[0].timing}</p>}
        </div>

        <fieldset className="min-w-0 space-y-3">
          <legend className="pb-3"><StepTitle step={2}>Nhập thông tin kiện hàng</StepTitle></legend>

          <div className="space-y-1.5">
            <label htmlFor="rate-weight" className="block font-bold">Cân nặng sau khi đóng gói (kg)</label>
            <input
              id="rate-weight"
              name="weight"
              type="text"
              inputMode="decimal"
              placeholder="Ví dụ 2,5"
              aria-invalid={Boolean(errors.weight)}
              aria-describedby={errors.weight ? "rate-weight-error rate-weight-help" : "rate-weight-help"}
              className={control}
            />
            {errors.weight && <p id="rate-weight-error" className="text-sm font-medium text-red-700">{errors.weight}</p>}
            <p id="rate-weight-help" className="text-sm text-slate-600">Chưa cân được kiện hàng? Bạn có thể nhập đủ ba kích thước bên dưới.</p>
          </div>

          <button
            type="button"
            aria-controls="rate-dimensions"
            aria-expanded={includeDimensions}
            onClick={() => {
              setIncludeDimensions(!includeDimensions);
              setErrors((previous) => ({ ...previous, weight: undefined, length: undefined, width: undefined, height: undefined }));
              setResult(null);
            }}
            className="flex min-h-12 w-full items-center justify-between gap-2.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-left font-bold text-brand-navy hover:bg-sky-50"
          >
            {includeDimensions ? "Ẩn kích thước kiện hàng" : "Thêm kích thước kiện hàng"}
            <ChevronDown aria-hidden="true" className={`h-5 w-5 shrink-0 ${includeDimensions ? "rotate-180" : ""}`} />
          </button>

          <fieldset id="rate-dimensions" hidden={!includeDimensions} disabled={!includeDimensions} className="min-w-0">
            <legend className="sr-only">Kích thước kiện hàng</legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {dimensions.map(({ name, label, placeholder }) => (
                <div key={name} className="min-w-0 space-y-1.5">
                  <label htmlFor={`rate-${name}`} className="block text-sm font-bold">{label} (cm)</label>
                  <input
                    id={`rate-${name}`}
                    name={name}
                    type="text"
                    inputMode="decimal"
                    placeholder={placeholder}
                    aria-invalid={Boolean(errors[name])}
                    aria-describedby={errors[name] ? `rate-${name}-error` : undefined}
                    className={control}
                  />
                  {errors[name] && <p id={`rate-${name}-error`} className="text-sm font-medium text-red-700">{errors[name]}</p>}
                </div>
              ))}
            </div>
          </fieldset>
        </fieldset>

        <button type="submit" className={`w-full sm:w-auto ${primary}`}>
          Xem cước ước tính <ArrowRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </form>

      <section
        aria-labelledby="estimate-title"
        className={`${result ? "block" : "hidden lg:block"} min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6`}
      >
        <h2 id="estimate-title" ref={resultHeading} tabIndex={-1} className="scroll-mt-28">
          <StepTitle step={3}>Kết quả tra cứu</StepTitle>
        </h2>
        <div className="mt-3" aria-live="polite">
          {result ? (
            <>
              <div className="rounded-xl bg-sky-50 p-4">
                <p className="font-semibold text-slate-700">Cước ước tính</p>
                <p className="mt-1 break-words text-2xl font-black text-brand-navy sm:text-4xl">
                  {hasPrice ? money.format(result.price) : "Mốc này cần báo giá trực tiếp"}
                </p>
                {hasPrice && (
                  <p className="mt-1 text-sm text-slate-700">
                    Tương đương <strong>{money.format(Math.round(result.price / result.chargeableWeight))}/kg</strong>
                  </p>
                )}
                <p className="mt-2 text-sm text-slate-700">
                  Cước được tính theo <strong>{kilograms.format(result.chargeableWeight)} kg</strong>.
                </p>
              </div>

              <dl className="mt-2 divide-y divide-slate-200 text-sm">
                {[
                  { label: "Cân nặng thực tế", value: result.actualWeight },
                  { label: "Cân nặng quy đổi từ kích thước", value: result.volumetricWeight },
                ].map(({ label, value }) => (
                  <div key={label} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2.5">
                    <dt className="text-slate-600">{label}</dt>
                    <dd className="font-bold text-slate-900">{kilograms.format(value)} kg</dd>
                  </div>
                ))}
              </dl>

              <Link href={quoteHref} className={`mt-4 w-full sm:w-auto ${primary}`}>
                Nhận báo giá <ArrowRight aria-hidden="true" className="h-5 w-5" />
              </Link>

              <section aria-labelledby="estimate-notes-title" className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <h3 id="estimate-notes-title" className="flex items-center gap-2 font-bold text-brand-navy">
                  <AlertCircle aria-hidden="true" className="h-5 w-5 shrink-0 text-amber-700" />
                  Lưu ý quan trọng
                </h3>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
                  <li>Cước ước tính chưa bao gồm phụ thu (nếu có).</li>
                  <li>Cân nặng thực tế sau khi đóng thùng có thể chênh lệch khoảng 1 kg mỗi kiện.</li>
                  <li>Mỗi kiện tối đa 25 kg. Hàng vượt mức sẽ được tách kiện.</li>
                  <li>Hàng quá khổ được tính cước theo trọng lượng quy đổi từ kích thước.</li>
                  <li><strong>Không nhận</strong> thịt heo, bò, gà, trứng, yến, hàng giả và các mặt hàng tương tự.</li>
                  <li><strong>Tuyến tàu biển</strong> nhận hàng từ 5 kg trở lên.</li>
                  <li>Khuyến nghị mua bảo hiểm cho hàng hóa có giá trị trên 3 triệu đồng.</li>
                </ul>
              </section>
            </>
          ) : (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              Chọn nơi gửi đến, nhập thông tin kiện hàng rồi bấm Xem cước ước tính.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
