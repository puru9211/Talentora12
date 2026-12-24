import type { Job, SearchFilters } from "@/supabase/types";

type JSearchResult = {
  job_id?: string | null;
  job_title?: string | null;
  employer_name?: string | null;
  job_city?: string | null;
  job_state?: string | null;
  job_country?: string | null;
  job_employment_type?: string | null;
  job_is_remote?: boolean | null;
  job_description?: string | null;
  job_apply_link?: string | null;
  job_posted_at_datetime_utc?: string | null;
  job_min_salary?: number | null;
  job_max_salary?: number | null;
  job_salary_currency?: string | null;
};

type JSearchResponse = {
  data?: JSearchResult[];
};

export async function searchJSearch(
  filters: SearchFilters
): Promise<Job[]> {
  const key = process.env.JSEARCH_API_KEY;

  if (!key) return [];

  const host = process.env.JSEARCH_API_HOST || "jsearch.p.rapidapi.com";
  const url = new URL(`https://${host}/search`);
  url.searchParams.set(
    "query",
    `${filters.q} in ${filters.location || "United States"}`
  );
  url.searchParams.set("page", String(filters.page || 1));
  url.searchParams.set("num_pages", "1");
  url.searchParams.set("country", "us");

  const response = await fetch(url, {
    headers: {
      "X-RapidAPI-Key": key,
      "X-RapidAPI-Host": host,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    throw new Error(`JSearch API error: ${response.status}`);
  }

  const data = await response.json() as JSearchResponse;

  return (Array.isArray(data.data) ? data.data : [])
    .filter((job): job is JSearchResult & { job_id: string; job_apply_link: string } =>
      Boolean(job.job_id && job.job_apply_link)
    )
    .map((job): Job => {
      const location = [
        job.job_city,
        job.job_state,
        job.job_country || "United States",
      ].filter(Boolean).join(", ");
      const salary = job.job_min_salary != null && job.job_max_salary != null
        ? `${job.job_salary_currency || "USD"} ${job.job_min_salary} - ${job.job_max_salary}`
        : null;

      return {
        id: `jsearch-${job.job_id}`,
        externalId: job.job_id,
        source: "JSearch",
        title: job.job_title || "Untitled job",
        company: job.employer_name || "Company not listed",
        location,
        salary,
        employmentType: job.job_employment_type || null,
        remote: Boolean(job.job_is_remote),
        description: job.job_description || "",
        applyUrl: job.job_apply_link,
        postedAt: job.job_posted_at_datetime_utc || null,
      };
    });
}
