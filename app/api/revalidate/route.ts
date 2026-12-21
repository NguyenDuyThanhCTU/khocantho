import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { planDashboardRevalidation } from "@/lib/dashboard-revalidation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_AGE = 5 * 60 * 1000;

export async function POST(request: Request) {
  const secret = process.env.REVALIDATION_SECRET?.trim();
  const siteKey = process.env.DASHBOARD_PUBLIC_SITE_KEY?.trim();
  const timestamp = request.headers.get("x-revalidate-timestamp")?.trim();
  const signature = request.headers.get("x-revalidate-signature")?.trim().replace(/^sha256=/i, "");
  if (!siteKey || !secret) {
    return NextResponse.json({ success: false, errorCode: "revalidation_not_configured" }, { status: 503 });
  }
  if (request.headers.get("x-public-site-key")?.trim() !== siteKey ||
      !timestamp || !/^\d{13}$/.test(timestamp) || Math.abs(Date.now() - Number(timestamp)) > MAX_AGE ||
      !signature || !/^[a-f\d]{64}$/i.test(signature)) {
    return NextResponse.json({ success: false, errorCode: "invalid_revalidation_credentials" }, { status: 401 });
  }

  const raw = await request.text();
  const expected = createHmac("sha256", secret).update(`${timestamp}.${raw}`).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, "hex"))) {
    return NextResponse.json({ success: false, errorCode: "invalid_revalidation_signature" }, { status: 401 });
  }

  const payload = await new Response(raw).json().catch(() => null);
  const plan = planDashboardRevalidation(payload);
  if (!plan) {
    return NextResponse.json({ success: false, errorCode: "invalid_revalidation_payload" }, { status: 400 });
  }
  if (!plan.health && !plan.acceptedTags.length && !plan.acceptedPaths.length) {
    return NextResponse.json({ success: false, errorCode: "no_supported_revalidation_targets" }, { status: 400 });
  }

  for (const tag of plan.acceptedTags) revalidateTag(tag);
  for (const path of plan.acceptedPaths) revalidatePath(path);
  if (plan.layoutRevalidated) revalidatePath("/", "layout");

  const receiverVersion = "an-tam-express-2";
  return NextResponse.json({
    success: true,
    status: "accepted",
    event: plan.event,
    eventId: plan.eventId,
    contractVersion: plan.contractVersion,
    ackVersion: "frontend-revalidation-ack-v1",
    receiverVersion,
    acceptedTags: plan.acceptedTags,
    acceptedPaths: plan.acceptedPaths,
    errors: [],
    data: {
      receiverVersion,
      contractVersion: plan.contractVersion,
      event: plan.event,
      module: plan.module,
      authMode: "hmac",
      layoutRevalidated: plan.layoutRevalidated,
      revalidatedTags: plan.acceptedTags,
      revalidatedPaths: plan.acceptedPaths,
      ignoredTags: plan.ignoredTags,
      ignoredPaths: plan.ignoredPaths,
    },
  });
}
