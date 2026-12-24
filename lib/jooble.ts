
import type { Job, SearchFilters } from "@/supabase/types";

type JoobleJob = {
  id?: string | number | null;
  title?: string | null;
  company?: string | null;
  location?: string | null;
  salary?: string | null;
  type?: string | null;
  snippet?: string | null;
  link?: string | null;
  updated?: string | null;
};

type JoobleResponse = {
  jobs?: JoobleJob[];
};

export async function searchJooble(
  filters: SearchFilters
): Promise<Job[]> {
  const key = process.env.JOOBLE_API_KEY;

  if (!key) return [];

  const response = await fetch(
    `https://jooble.org/api/${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        keywords: filters.q,
        location: filters.location || "United States",
        page: filters.page || 1,
        ResultOnPage: 20,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    }
  );

  if (!response.ok) {
    throw new Error(`Jooble API error: ${response.status}`);
  }

  const data = await response.json() as JoobleResponse;

  return (data.jobs || []).map((job): Job => ({
    id: `jooble-${job.id}`,
    externalId: String(job.id),
    source: "Jooble",
    title: job.title || "Untitled job",
    company: job.company || "Company not listed",
    location: job.location || "United States",
    salary: job.salary || null,
    employmentType: job.type || null,
    remote: /remote/i.test(job.location || ""),
    description: job.snippet || "",
    applyUrl: job.link || "",
    postedAt: job.updated || null,
  }));
}
