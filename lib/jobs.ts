
import { searchJooble } from "./jooble";
import { searchJSearch } from "./jsearch";
import type { Job, SearchFilters } from "@/supabase/types";

export async function searchAllJobs(
  filters: SearchFilters
) {
  const [jooble, jsearch] = await Promise.allSettled([
    searchJooble(filters),
    searchJSearch(filters),
  ]);

  const jobs: Job[] = [
    ...(jooble.status === "fulfilled" ? jooble.value : []),
    ...(jsearch.status === "fulfilled" ? jsearch.value : []),
  ];

  const unique = new Map<string, Job>();

  for (const job of jobs) {
    if (!job.applyUrl) continue;

    const key = [
      job.title,
      job.company,
      job.location,
    ].join("|").toLowerCase().replace(/[^a-z0-9|]/g, "");

    if (!unique.has(key)) {
      unique.set(key, job);
    }
  }

  let results = [...unique.values()];

  if (filters.remote === "true") {
    results = results.filter(job => job.remote);
  } else if (filters.remote === "false") {
    results = results.filter(job => !job.remote);
  }

  return {
    jobs: results,
    providers: {
      jooble: jooble.status,
      jsearch: jsearch.status,
    },
  };
}
