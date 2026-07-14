"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Project, User } from "@/lib/types";

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = use(params);
  const [user, setUser] = useState<Partial<User> | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/users/${username}`)
      .then(async (res) => {
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const data = await res.json();
        setUser(data.user);
        setProjects(data.projects);
      })
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) {
    return (
      <main className="flex-1 px-6 py-10">
        <p className="text-neutral-500 text-sm">Loading...</p>
      </main>
    );
  }

  if (notFound || !user) {
    return (
      <main className="flex-1 px-6 py-10">
        <p className="text-neutral-400 text-sm">No user found at @{username}.</p>
      </main>
    );
  }

  return (
    <main className="flex-1 px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-semibold mb-1">{user.name || `@${user.username}`}</h1>
        <p className="text-neutral-500 text-sm mb-1">@{user.username}</p>
        {user.bio && <p className="text-neutral-400 text-sm mb-8">{user.bio}</p>}

        <h2 className="font-medium text-sm text-neutral-300 mb-3">Public projects</h2>
        {projects.length === 0 ? (
          <p className="text-neutral-500 text-sm">No public projects yet.</p>
        ) : (
          <ul className="space-y-2">
            {projects.map((p) => (
              <li key={p._id}>
                <Link
                  href={`/u/${username}/${p._id}`}
                  className="block bg-neutral-900 border border-neutral-800 hover:border-neutral-600 rounded-lg px-4 py-3 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{p.name}</span>
                    <span className="text-xs text-neutral-500">
                      {p.rows?.length || 0} row{p.rows?.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  {p.description && (
                    <p className="text-neutral-500 text-sm mt-1">{p.description}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
