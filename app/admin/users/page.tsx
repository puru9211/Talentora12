
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";

export default async function AdminPage() {
  await requireAdmin();

  const db = createAdminClient();

  const [
    users,
    jobs,
    subscriptions,
    payments
  ] = await Promise.all([
    db.from("profiles").select("*", { count: "exact", head: true }),
    db.from("jobs").select("*", { count: "exact", head: true }),
    db.from("subscriptions").select("*", { count: "exact", head: true })
      .in("plan", ["professional", "premium"])
      .eq("status", "active"),
    db.from("subscriptions").select("plan,status").eq("status", "active"),
  ]);

  const metrics = [
    ["Registered candidates", users.count ?? 0],
    ["Imported job records", jobs.count ?? 0],
    ["Active paid memberships", subscriptions.count ?? 0],
    ["Active subscriptions", payments.data?.length ?? 0],
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">Administration</h1>
      <p className="text-slate-500 mt-2">Talentora platform overview.</p>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-10">
        {metrics.map(([label, value]) => (
          <div key={String(label)} className="bg-white border rounded-xl p-6">
            <p className="text-slate-500 text-sm">{label}</p>
            <p className="text-3xl font-bold mt-3">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
