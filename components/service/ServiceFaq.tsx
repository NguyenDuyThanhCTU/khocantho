"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { ServiceRoute } from "@/lib/content-types";
import { cn } from "@/lib/utils";

export default function ServiceFaq({ faqs }: { faqs: ServiceRoute["faqs"] }) {
  const [openFAQ, setOpenFAQ] = useState<number | null>(0);
  return (
    <section>
      <h2 className="mb-3 text-xl font-extrabold text-brand-navy sm:text-2xl">
        Câu hỏi thường gặp
      </h2>

      <div className="space-y-2">
        {faqs.map((faq, index) => {
          const isOpen = openFAQ === index;
          return (
            <div
              key={faq.question + index}
              className={cn(
                "bg-white border rounded-xl overflow-hidden transition-all duration-300",
                isOpen
                  ? "border-brand-orange shadow-lg shadow-brand-orange/5"
                  : "border-slate-200 hover:border-brand-orange/50",
              )}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenFAQ(isOpen ? null : index)}
                className="flex min-h-11 w-full items-center justify-between gap-2 p-3.5 text-left text-sm font-bold text-slate-800"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={cn(
                    "w-5 h-5 shrink-0 transition-transform duration-300",
                    isOpen && "rotate-180 text-brand-orange",
                  )}
                />
              </button>
              {isOpen && (
                <p className="px-3.5 pb-3.5 text-sm leading-relaxed text-slate-600 motion-safe:animate-[fade-in_200ms_ease-out]">
                  {faq.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
