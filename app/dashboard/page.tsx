import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function throwDashboardQueryError(
  table: string,
  error: { code?: string; message: string; details?: string; hint?: string }
) {
  const details = [error.code, error.message, error.details, error.hint]
    .filter(Boolean)
    .join(": ");
  throw new Error(
    `Dashboard query for ${table} failed: ${details || "Supabase returned no error details"}`
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [
    { data: profile, error: profileError },
    { count: saved, error: savedError },
    { count: applications, error: applicationsError },
    { data: subscription, error: subscriptionError },
  ] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase.from("saved_jobs").select("*", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("applications").select("*", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("subscriptions").select("plan,status").eq("user_id", user.id).maybeSingle(),
  ]);

  if (profileError) throwDashboardQueryError("profiles", profileError);
  if (savedError) throwDashboardQueryError("saved_jobs", savedError);
  if (applicationsError) {
    throwDashboardQueryError("applications", applicationsError);
  }
  if (subscriptionError) {
    throwDashboardQueryError("subscriptions", subscriptionError);
  }

  return (
    <main>
      <p className="text-blue-600 font-semibold">YOUR CAREER DASHBOARD</p>
      <h1 className="text-3xl font-bold mt-2">
        Welcome, {profile?.full_name || "Candidate"}!
      </h1>
      <p className="text-slate-500 mt-2">
        Your next opportunity could be just one search away.
      </p>
      <div className="grid sm:grid-cols-3 gap-5 mt-10">
        {[
          ["Saved jobs", saved ?? 0],
          ["Applications", applications ?? 0],
          ["Membership", subscription?.plan || "Free"],
        ].map(([label, value]) => (
          <div key={String(label)} className="bg-white border rounded-xl p-6">
            <p className="text-slate-500">{label}</p>
            <p className="text-3xl font-bold mt-3">{value}</p>
          </div>
        ))}
      </div>
      <section className="bg-white border rounded-xl p-7 mt-8">
        <h2 className="text-xl font-bold">Discover your next job</h2>
        <p className="text-slate-500 mt-2">
          Explore opportunities from US job providers.
        </p>
        <Link href="/jobs"
          className="inline-block mt-5 bg-blue-600 text-white px-5 py-3 rounded-lg">
          Search jobs →
        </Link>
      </section>
    </main>
  );
}
