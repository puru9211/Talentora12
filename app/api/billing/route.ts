
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured" },
      { status: 503 }
    );
  }

  const stripe = getStripe();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      await request.text(),
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });
  }

  const db = createAdminClient();

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      let userId: string | undefined;
      let subscriptionId: string | undefined;
      let customerId: string | undefined;
      let priceId: string | undefined;
      let plan: "professional" | "premium" | "free" = "free";
      let status = "inactive";
      let periodEnd: string | null = null;

      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;

        userId = session.metadata?.userId;
        customerId = typeof session.customer === "string"
          ? session.customer : undefined;
        subscriptionId = typeof session.subscription === "string"
          ? session.subscription : undefined;
      } else {
        const subscription = event.data.object as Stripe.Subscription;

        userId = subscription.metadata.userId;
        customerId = typeof subscription.customer === "string"
          ? subscription.customer : undefined;
        subscriptionId = subscription.id;
        priceId = subscription.items.data[0]?.price.id;
        status = subscription.status;

        const end = subscription.current_period_end;
        periodEnd = end ? new Date(end * 1000).toISOString() : null;

        if (subscription.status === "active" ||
            subscription.status === "trialing") {
          plan = subscription.metadata.plan === "premium"
            ? "premium" : "professional";
        }
      }

      if (subscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(
          subscriptionId
        );

        priceId = subscription.items.data[0]?.price.id;
        status = subscription.status;

        const end = subscription.current_period_end;
        periodEnd = end ? new Date(end * 1000).toISOString() : null;

        if (subscription.status === "active" ||
            subscription.status === "trialing") {
          plan = subscription.metadata.plan === "premium"
            ? "premium" : "professional";
        } else {
          plan = "free";
        }
      }

      if (userId) {
        const { error } = await db.from("subscriptions").upsert({
          user_id: userId,
          stripe_customer_id: customerId,
          stripe_subscription_id: subscriptionId,
          stripe_price_id: priceId,
          plan,
          status,
          current_period_end: periodEnd,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id" });

        if (error) throw error;
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
