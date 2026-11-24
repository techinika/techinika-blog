import { NextRequest, NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import {
  confirmInvoiceAndRegistration,
  getEventAdminClient,
} from "@/lib/event-service";
import {
  verifyPaypackTransaction,
  verifyPaypackWebhookSignature,
  verifyPesapalTransaction,
} from "@/lib/payment-providers";

async function handlePesapalIpn(
  request: NextRequest,
  orderTrackingId: string,
  orderMerchantReference: string,
  orderNotificationType: string,
) {
  if (!orderTrackingId) {
    return NextResponse.json(
      {
        orderNotificationType: orderNotificationType || "IPNCHANGE",
        orderTrackingId: "",
        orderMerchantReference: orderMerchantReference || "",
        status: 500,
      },
      { status: 400 },
    );
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 500 },
    );
  }

  let { data: invoice } = await supabase
    .from("event_invoices")
    .select("id, amount, currency, provider_tx_ref, provider_tx_id, status")
    .eq("provider_tx_id", orderTrackingId)
    .maybeSingle();

  if (!invoice && orderMerchantReference) {
    const fallback = await supabase
      .from("event_invoices")
      .select("id, amount, currency, provider_tx_ref, provider_tx_id, status")
      .eq("provider_tx_ref", orderMerchantReference)
      .maybeSingle();
    invoice = fallback.data ?? null;
  }

  if (!invoice) {
    return NextResponse.json({
      orderNotificationType: orderNotificationType || "IPNCHANGE",
      orderTrackingId,
      orderMerchantReference,
      status: 200,
    });
  }

  if (invoice.status === "paid") {
    await confirmInvoiceAndRegistration(supabase, {
      invoiceId: invoice.id,
      originHint: request.nextUrl.origin,
    });
    return NextResponse.json({
      orderNotificationType: orderNotificationType || "IPNCHANGE",
      orderTrackingId,
      orderMerchantReference,
      status: 200,
    });
  }

  const verification = await verifyPesapalTransaction(
    orderTrackingId,
    invoice.provider_tx_ref,
    Number(invoice.amount) || 0,
    invoice.currency || "RWF",
  );

  if (verification.verified) {
    await confirmInvoiceAndRegistration(supabase, {
      invoiceId: invoice.id,
      provider: "pesapal",
      paymentMethod: verification.paymentMethod || "card",
      providerTxId: verification.orderTrackingId,
      providerTxRef: verification.merchantReference || invoice.provider_tx_ref,
      originHint: request.nextUrl.origin,
    });
  } else {
    console.warn("Pesapal IPN verification pending/rejected:", verification.reason);
  }

  return NextResponse.json({
    orderNotificationType: orderNotificationType || "IPNCHANGE",
    orderTrackingId,
    orderMerchantReference,
    status: 200,
  });
}

export async function GET(request: NextRequest) {
  try {
    const orderTrackingId =
      request.nextUrl.searchParams.get("OrderTrackingId") ||
      request.nextUrl.searchParams.get("orderTrackingId") ||
      "";
    const orderMerchantReference =
      request.nextUrl.searchParams.get("OrderMerchantReference") ||
      request.nextUrl.searchParams.get("orderMerchantReference") ||
      "";
    const orderNotificationType =
      request.nextUrl.searchParams.get("OrderNotificationType") ||
      request.nextUrl.searchParams.get("orderNotificationType") ||
      "IPNCHANGE";

    return await handlePesapalIpn(
      request,
      orderTrackingId.trim(),
      orderMerchantReference.trim(),
      orderNotificationType.trim(),
    );
  } catch (error) {
    console.error("Pesapal GET IPN error:", error);
    return NextResponse.json(
      { error: "IPN processing failed" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const paypackSignature = request.headers.get("x-paypack-signature") || "";
    const providerParam = (
      request.nextUrl.searchParams.get("provider") || ""
    ).toLowerCase();

    const rawBody = await request.text();
    let payload: Record<string, unknown> | null = null;
    try {
      payload = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : null;
    } catch {
      payload = null;
    }

    // Paypack Webhook Flow
    if (paypackSignature || providerParam === "paypack") {
      if (!getEnv("PAYPACK_WEBHOOK_SECRET")) {
        return NextResponse.json(
          { error: "Paypack webhook secret is not configured" },
          { status: 503 },
        );
      }

      const validSig = await verifyPaypackWebhookSignature(
        rawBody,
        paypackSignature,
      );
      if (!validSig) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const txData =
        payload?.data && typeof payload.data === "object"
          ? (payload.data as Record<string, unknown>)
          : null;
      const ref = typeof txData?.ref === "string" ? txData.ref.trim() : "";
      const eventKind =
        typeof payload?.event_kind === "string" ? payload.event_kind : "";

      if (!ref || (eventKind && eventKind !== "transaction:processed")) {
        return NextResponse.json({ received: true });
      }

      const supabase = getEventAdminClient();
      if (!supabase) {
        return NextResponse.json(
          { error: "Database not configured" },
          { status: 500 },
        );
      }

      const { data: invoice } = await supabase
        .from("event_invoices")
        .select("id, amount, currency, payment_method, provider_tx_ref, status")
        .eq("provider_tx_ref", ref)
        .maybeSingle();

      if (!invoice) {
        return NextResponse.json({ received: true, ignored: "unknown_invoice" });
      }

      if (invoice.status === "paid") {
        await confirmInvoiceAndRegistration(supabase, {
          invoiceId: invoice.id,
          originHint: request.nextUrl.origin,
        });
        return NextResponse.json({ received: true, alreadyPaid: true });
      }

      const verification = await verifyPaypackTransaction(
        ref,
        Number(invoice.amount) || 0,
        invoice.currency || "RWF",
      );

      if (!verification.verified) {
        console.warn(
          "Paypack webhook verification pending/rejected:",
          verification.reason,
        );
        return NextResponse.json({ received: true, verified: false });
      }

      await confirmInvoiceAndRegistration(supabase, {
        invoiceId: invoice.id,
        provider: "paypack",
        paymentMethod: invoice.payment_method || "mobile_money",
        providerTxId: verification.ref,
        providerTxRef: verification.ref,
        originHint: request.nextUrl.origin,
      });

      return NextResponse.json({ received: true, confirmed: true });
    }

    // Pesapal IPN POST Flow
    const orderTrackingId =
      typeof payload?.OrderTrackingId === "string"
        ? payload.OrderTrackingId.trim()
        : typeof payload?.orderTrackingId === "string"
          ? payload.orderTrackingId.trim()
          : "";
    const orderMerchantReference =
      typeof payload?.OrderMerchantReference === "string"
        ? payload.OrderMerchantReference.trim()
        : typeof payload?.orderMerchantReference === "string"
          ? payload.orderMerchantReference.trim()
          : "";
    const orderNotificationType =
      typeof payload?.OrderNotificationType === "string"
        ? payload.OrderNotificationType.trim()
        : "IPNCHANGE";

    if (orderTrackingId || providerParam === "pesapal") {
      return await handlePesapalIpn(
        request,
        orderTrackingId,
        orderMerchantReference,
        orderNotificationType,
      );
    }

    return NextResponse.json({ error: "Unauthorized webhook" }, { status: 401 });
  } catch (error) {
    console.error("Payment webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
