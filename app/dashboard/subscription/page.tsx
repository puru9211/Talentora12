import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function SubscriptionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: subscription, error } = await supabase
    .from("subscriptions")
    .select("plan,status,current_period_end")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw error;

  return (
    <main>
      <h1 className="text-3xl font-bold">Your subscription</h1>
      <section className="bg-white border rounded-xl p-6 mt-8">
        <p className="text-slate-500">Current plan</p>
        <p className="text-2xl font-bold capitalize mt-2">
          {subscription?.plan ?? "Free"}
        </p>
        <p className="text-sm text-slate-500 mt-2">
          Status: {subscription?.status ?? "inactive"}
        </p>
        {subscription?.current_period_end && (
          <p className="text-sm text-slate-500 mt-1">
            Current period ends {new Date(subscription.current_period_end).toLocaleDateString()}
          </p>
        )}
        <Link href="/pricing"
          className="inline-block mt-5 bg-blue-600 text-white px-5 py-3 rounded-lg">
          View plans
        </Link>
      </section>
    </main>
  );
}
