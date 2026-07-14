"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Project } from "@/lib/types";

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function loadProjects() {
    const res = await fetch("/api/projects");
    if (res.ok) setProjects(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    // loadProject only calls setState after its internal `await fetch(...)`
    // resolves, never synchronously; this rule can't trace across the await
    // boundary and flags it as a false positive.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProjects();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Project name is required");
      return;
    }
    setCreating(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    setCreating(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      return;
    }
    setName("");
    setDescription("");
    loadProjects();
  }

  async function togglePublic(p: Project) {
    await fetch(`/api/projects/${p._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublic: !p.isPublic }),
    });
    loadProjects();
  }

  return (
    <main className="flex-1 px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold mb-1">Your projects</h1>
        <p className="text-neutral-400 mb-8 text-sm">
          Manage your projects and control what&apos;s public.
        </p>

        <form
          onSubmit={handleCreate}
          className="bg-neutral-900 border border-neutral-800 rounded-lg p-4 mb-8 space-y-3"
        >
          <h2 className="font-medium text-sm text-neutral-300">New project</h2>
          <input
            className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-sm outline-none focus:border-neutral-600"
            placeholder="Project name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-sm outline-none focus:border-neutral-600"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            disabled={creating}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2"
          >
            {creating ? "Creating..." : "Add project"}
          </button>
        </form>

        {loading ? (
          <p className="text-neutral-500 text-sm">Loading...</p>
        ) : projects.length === 0 ? (
          <p className="text-neutral-500 text-sm">
            No projects yet. Add one above.
          </p>
        ) : (
          <ul className="space-y-2">
            {projects.map((p) => (
              <li
                key={p._id}
                className="bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-3"
              >
                <div className="flex items-center justify-between">
                  <Link
                    href={`/dashboard/projects/${p._id}`}
                    className="font-medium hover:text-emerald-400"
                  >
                    {p.name}
                  </Link>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-neutral-500">
                      {p.rows?.length || 0} row{p.rows?.length === 1 ? "" : "s"}
                    </span>
                    <button
                      onClick={() => togglePublic(p)}
                      className={`text-xs rounded-full px-2.5 py-1 border ${
                        p.isPublic
                          ? "border-emerald-700 text-emerald-400 bg-emerald-950/40"
                          : "border-neutral-700 text-neutral-400"
                      }`}
                    >
                      {p.isPublic ? "Public" : "Private"}
                    </button>
                  </div>
                </div>
                {p.description && (
                  <p className="text-neutral-500 text-sm mt-1">
                    {p.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
