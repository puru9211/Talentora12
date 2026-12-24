
"use client";

import { useState } from "react";
import Navbar from "@/components/navbar";
import type { Job } from "@/supabase/types";

export default function JobsPage() {
  const [query, setQuery] = useState("Software Engineer");
  const [location, setLocation] = useState("United States");
  const [remote, setRemote] = useState("all");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<string[]>([]);

  async function search() {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        q: query,
        location,
        remote,
      });

      const response = await fetch(`/api/jobs?${params}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Search failed");
      }

      setJobs(data.jobs);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="max-w-6xl mx-auto px-5 py-12">
        <h1 className="text-4xl font-bold">Explore US jobs</h1>
        <p className="text-slate-500 mt-3">
          Discover opportunities from Jooble and JSearch.
        </p>

        <div className="grid md:grid-cols-3 gap-3 bg-white border p-5 rounded-2xl mt-8">
          <input
            className="border rounded-lg p-3"
            placeholder="Job title or skill"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />

          <input
            className="border rounded-lg p-3"
            placeholder="City, state or United States"
            value={location}
            onChange={e => setLocation(e.target.value)}
          />

          <select
            className="border rounded-lg p-3"
            value={remote}
            onChange={e => setRemote(e.target.value)}
          >
            <option value="all">All work arrangements</option>
            <option value="true">Remote</option>
            <option value="false">Non-remote</option>
          </select>

          <button
            disabled={loading}
            onClick={search}
            className="md:col-span-3 bg-blue-600 text-white rounded-lg p-3 font-semibold"
          >
            {loading ? "Searching providers..." : "Search jobs"}
          </button>
        </div>

        {error && (
          <p className="text-amber-700 mt-5">{error}</p>
        )}

        <div className="space-y-4 mt-8">
          {jobs.map(job => (
            <article key={job.id}
              className="bg-white border rounded-xl p-6">
              <div className="flex justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{job.title}</h2>
                  <p className="text-slate-500 mt-1">{job.company}</p>
                </div>

                <button
                  onClick={() => setSaved(old =>
                    old.includes(job.id)
                      ? old.filter(id => id !== job.id)
                      : [...old, job.id]
                  )}
                  className="text-blue-600 text-sm"
                >
                  {saved.includes(job.id) ? "★ Saved" : "☆ Save"}
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mt-4 text-sm">
                <span className="bg-slate-100 px-3 py-1 rounded-full">
                  {job.location}
                </span>
                <span className="bg-slate-100 px-3 py-1 rounded-full">
                  {job.employmentType || "Type not specified"}
                </span>
                {job.remote && (
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
                    Remote
                  </span>
                )}
              </div>

              <p className="text-green-700 font-semibold mt-4">
                {job.salary || "Salary not disclosed"}
              </p>

              <p className="text-slate-500 mt-3 line-clamp-3">
                {job.description}
              </p>

              <div className="flex justify-between items-center mt-5">
                <span className="text-xs text-slate-400">
                  Source: {job.source}
                </span>
                {job.applyUrl && (
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg"
                  >
                    Apply now →
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </main>
    </>
  );
}
