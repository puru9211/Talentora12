import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function ApplicationsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: applications, error } = await supabase
    .from("applications")
    .select("id,status,applied_at,created_at,jobs(title,company,location)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (
    <main>
      <h1 className="text-3xl font-bold">Applications</h1>
      <p className="text-slate-500 mt-2">
        Keep track of the jobs you are pursuing.
      </p>
      <div className="space-y-4 mt-8">
        {applications.map(application => {
          const job = Array.isArray(application.jobs)
            ? application.jobs[0]
            : application.jobs;

          return (
            <article key={application.id} className="bg-white border rounded-xl p-5">
              <h2 className="font-bold text-xl">{job?.title ?? "Job application"}</h2>
              <p className="text-slate-500">
                {[job?.company, job?.location].filter(Boolean).join(" · ")}
              </p>
              <p className="text-sm mt-3 capitalize">Status: {application.status}</p>
              {application.applied_at && (
                <p className="text-sm text-slate-500 mt-1">
                  Applied {new Date(application.applied_at).toLocaleDateString()}
                </p>
              )}
            </article>
          );
        })}
        {applications.length === 0 && (
          <p className="text-slate-500">
            No applications yet. <Link href="/jobs" className="text-blue-600">Explore jobs</Link>
          </p>
        )}
      </div>
    </main>
  );
}
