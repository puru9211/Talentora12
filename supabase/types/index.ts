
export type Job = {
  id: string;
  externalId: string;
  source: "Jooble" | "JSearch";
  title: string;
  company: string;
  location: string;
  salary: string | null;
  employmentType: string | null;
  remote: boolean;
  description: string;
  applyUrl: string;
  postedAt: string | null;
};

export type SearchFilters = {
  q: string;
  location?: string;
  page?: number;
  remote?: "all" | "true" | "false";
};
