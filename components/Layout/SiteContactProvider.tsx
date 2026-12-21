"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteContact } from "@/lib/dashboard";

const SiteContactContext = createContext<SiteContact | null>(null);

export function SiteContactProvider({ value, children }: { value: SiteContact; children: ReactNode }) {
  return <SiteContactContext.Provider value={value}>{children}</SiteContactContext.Provider>;
}

export function useSiteContact() {
  const contact = useContext(SiteContactContext);
  if (!contact) throw new Error("SiteContactProvider is required");
  return contact;
}
