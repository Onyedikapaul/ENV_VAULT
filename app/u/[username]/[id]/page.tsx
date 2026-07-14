"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Check } from "lucide-react";
import { Project } from "@/lib/types";

export default function PublicProjectPage({
  params,
}: {
  params: Promise<{ username: string; id: string }>;
}) {
  const { username, id } = use(params);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/projects/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Not found");
          return;
        }
        setProject(data);
      })
      .finally(() => setLoading(false));
  }, [id]);

  function copyValue(rowId: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopied(rowId);
    setTimeout(() => setCopied(null), 1200);
  }

  if (loading) {
    return (
      <main className="flex-1 px-6 py-10">
        <p className="text-neutral-500 text-sm">Loading...</p>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="flex-1 px-6 py-10">
        <p className="text-neutral-400 text-sm">
          {error || "Project not found."}
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 px-6 py-10">
      <div className="max-w-3xl mx-auto">
        <Link
          href={`/u/${username}`}
          className="inline-flex items-center gap-1 text-neutral-500 text-sm hover:text-neutral-300"
        >
          <ArrowLeft size={14} /> @{username}
        </Link>
        <h1 className="text-2xl font-semibold mt-2 mb-1">{project.name}</h1>
        {project.description && (
          <p className="text-neutral-400 text-sm mb-8">{project.description}</p>
        )}

        {project.notes && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4 mb-8">
            <h2 className="font-medium text-sm text-neutral-300 mb-2">Notes</h2>
            <p className="text-neutral-400 text-sm whitespace-pre-wrap">
              {project.notes}
            </p>
          </div>
        )}

        {project.rows.length === 0 ? (
          <p className="text-neutral-500 text-sm">
            No rows in this project yet.
          </p>
        ) : (
          <div className="border border-neutral-800 rounded-lg overflow-hidden">
            {project.rows.map((row, i) => (
              <div
                key={row.id}
                className={`flex items-center gap-3 px-4 py-3 ${
                  i !== 0 ? "border-t border-neutral-800" : ""
                }`}
              >
                <span className="font-mono text-sm text-neutral-300 w-1/3 truncate">
                  {row.name}
                </span>
                <span className="flex-1 font-mono text-sm text-neutral-400 truncate">
                  {row.value}
                </span>
                <button
                  onClick={() => copyValue(row.id, row.value)}
                  className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-200"
                >
                  {copied === row.id ? (
                    <>
                      <Check size={12} /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={12} /> Copy
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
