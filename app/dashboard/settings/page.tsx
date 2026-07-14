"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((data) => {
        setUsername(data.username || "");
        setEmail(data.email || "");
        setName(data.name || "");
        setBio(data.bio || "");
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const res = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, bio }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (loading) {
    return (
      <main className="flex-1 px-4 sm:px-6 py-10">
        <p className="text-neutral-500 text-sm">Loading...</p>
      </main>
    );
  }

  return (
    <main className="flex-1 px-4 sm:px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-neutral-500 text-sm hover:text-neutral-300"
        >
          <ArrowLeft size={14} /> Dashboard
        </Link>

        <h1 className="text-2xl font-semibold mt-2 mb-1">Profile settings</h1>
        <p className="text-neutral-400 text-sm mb-6">
          This is what shows up on{" "}
          <Link
            href={`/u/${username}`}
            className="text-emerald-500 hover:underline"
          >
            your public profile
          </Link>
          .
        </p>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-xs text-neutral-400">Username</label>
            <input
              disabled
              value={username}
              className="w-full mt-1 bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-sm text-neutral-500 cursor-not-allowed"
            />
            <p className="text-xs text-neutral-600 mt-1">
              Usernames can&apos;t be changed.
            </p>
          </div>

          <div>
            <label className="text-xs text-neutral-400">Email</label>
            <input
              disabled
              value={email}
              className="w-full mt-1 bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-sm text-neutral-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="text-xs text-neutral-400">Name</label>
            <input
              className="w-full mt-1 bg-neutral-900 border border-neutral-800 rounded-md px-3 py-2 text-sm outline-none focus:border-neutral-600"
              placeholder="Your display name"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs text-neutral-400">Bio</label>
            <textarea
              className="w-full mt-1 bg-neutral-900 border border-neutral-800 rounded-md px-3 py-2 text-sm outline-none focus:border-neutral-600 min-h-[90px]"
              placeholder="A short line about you"
              value={bio}
              maxLength={280}
              onChange={(e) => setBio(e.target.value)}
            />
            <p className="text-xs text-neutral-600 mt-1">{bio.length}/280</p>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            disabled={saving}
            className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2"
          >
            {saved ? (
              <>
                <Check size={15} /> Saved
              </>
            ) : saving ? (
              "Saving..."
            ) : (
              "Save changes"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
