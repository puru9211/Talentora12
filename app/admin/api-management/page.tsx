
import { requireAdmin } from "@/lib/auth";

export default async function ApiManagementPage() {
  await requireAdmin();

  const providers = [
    {
      name: "Jooble USA",
      configured: Boolean(process.env.JOOBLE_API_KEY),
      allowance: "100 requests/day default",
    },
    {
      name: "JSearch",
      configured: Boolean(process.env.JSEARCH_API_KEY),
      allowance: "Depends on RapidAPI subscription",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">Job API management</h1>
      <p className="text-slate-500 mt-2">
        Provider configuration status.
      </p>

      <div className="space-y-4 mt-8">
        {providers.map(provider => (
          <div key={provider.name}
            className="bg-white border rounded-xl p-6 flex justify-between items-center gap-3">
            <div>
              <h2 className="font-bold">{provider.name}</h2>
              <p className="text-slate-500 text-sm mt-1">
                {provider.allowance}
              </p>
            </div>
            <span className={provider.configured
              ? "text-green-700 font-semibold"
              : "text-amber-700 font-semibold"}>
              {provider.configured ? "Configured" : "Not configured"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
