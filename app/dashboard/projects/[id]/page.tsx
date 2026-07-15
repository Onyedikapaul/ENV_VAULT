"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  X,
  Copy,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Lock,
  Globe,
  StickyNote,
  ClipboardPaste,
  Link as LinkIcon,
  EditIcon,
} from "lucide-react";
import { Project } from "@/lib/types";

// Parses pasted .env-style text into { name, value } rows.
// Supports KEY=VALUE, KEY="VALUE", KEY='VALUE', skips blank lines and # comments.
function parseEnvBlob(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const eqIndex = line.indexOf("=");
      if (eqIndex === -1) return null;
      const name = line.slice(0, eqIndex).trim();
      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      return name ? { name, value } : null;
    })
    .filter((r): r is { name: string; value: string } => r !== null);
}

// "2025-12-01" -> "December 2025". Falls back to the project's createdAt
// date if no projectDate was set.
function formatProjectDate(project: Project) {
  const raw = project.projectDate || project.createdAt;
  if (!raw) return "";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export default function ManageProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [project, setProject] = useState<
    (Project & { isOwner?: boolean }) | null
  >(null);
  const [loading, setLoading] = useState(true);
  const [notFoundOrForbidden, setNotFoundOrForbidden] = useState("");
  const [rowName, setRowName] = useState("");
  const [rowValue, setRowValue] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const [username, setUsername] = useState("");
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [notes, setNotes] = useState("");
  const [editingNotes, setEditingNotes] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [importing, setImporting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [editProjectDate, setEditProjectDate] = useState("");

  // No synchronous setState here - `loading` already starts true,
  // and everything below only runs after the `await fetch` resolves.
  async function loadProject() {
    const res = await fetch(`/api/projects/${id}`);
    const data = await res.json();
    if (!res.ok) {
      setNotFoundOrForbidden(data.error || "Not found");
      setLoading(false);
      return;
    }
    setProject(data);
    setNotes(data.notes || "");
    setLoading(false);
  }

  useEffect(() => {
    // loadProject only calls setState after its internal `await fetch(...)`
    // resolves, never synchronously; this rule can't trace across the await
    // boundary and flags it as a false positive.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProject();
    if (typeof window !== "undefined") {
      setShareUrl(window.location.origin);
    }
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => d.user && setUsername(d.user.username));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleAddRow(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    if (!rowName.trim()) {
      setError("Row name is required");
      return;
    }
    setAdding(true);
    const res = await fetch(`/api/projects/${id}/rows`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: rowName, value: rowValue }),
    });
    setAdding(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      return;
    }
    const data = await res.json();
    setSuccessMsg(
      data.updated > 0 ? `Updated existing "${rowName}"` : `Added "${rowName}"`,
    );
    setTimeout(() => setSuccessMsg(""), 2500);
    setRowName("");
    setRowValue("");
    loadProject();
  }

  async function handleBulkImport() {
    setError("");
    setSuccessMsg("");
    const rows = parseEnvBlob(bulkText);
    if (rows.length === 0) {
      setError("Couldn't find any KEY=VALUE lines to import");
      return;
    }
    setImporting(true);
    const res = await fetch(`/api/projects/${id}/rows`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows }),
    });
    setImporting(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Something went wrong");
      return;
    }
    const data = await res.json();
    setSuccessMsg(`${data.added} added, ${data.updated} updated`);
    setTimeout(() => setSuccessMsg(""), 3000);
    setBulkText("");
    setBulkOpen(false);
    loadProject();
  }

  async function handleDeleteRow(rowId: string) {
    await fetch(`/api/projects/${id}/rows`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rowId }),
    });
    loadProject();
  }

  async function togglePublic() {
    if (!project) return;
    await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublic: !project.isPublic }),
    });
    loadProject();
  }

  function startEditing() {
    if (!project) return;
    setEditName(project.name);
    setEditDescription(project.description || "");
    setEditProjectDate(project.projectDate || "");
    setEditing(true);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editName.trim()) return;
    setSavingEdit(true);
    await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        description: editDescription,
        projectDate: editProjectDate,
      }),
    });
    setSavingEdit(false);
    setEditing(false);
    loadProject();
  }

  async function saveNotes() {
    setSavingNotes(true);
    await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });
    setSavingNotes(false);
    setEditingNotes(false);
    loadProject();
  }

  function copyValue(rowId: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopied(rowId);
    setTimeout(() => setCopied(null), 1200);
  }

  function copyShareLink() {
    navigator.clipboard.writeText(`${shareUrl}/u/${username}/${id}`);
    setCopied("share-link");
    setTimeout(() => setCopied(null), 1200);
  }

  if (loading) {
    return (
      <main className="flex-1 px-4 sm:px-6 py-10">
        <p className="text-neutral-500 text-sm">Loading...</p>
      </main>
    );
  }

  if (notFoundOrForbidden || !project) {
    return (
      <main className="flex-1 px-4 sm:px-6 py-10">
        <p className="text-neutral-400 text-sm">
          {notFoundOrForbidden || "Project not found."}
        </p>
        <Link href="/dashboard" className="text-emerald-500 text-sm underline">
          Back to dashboard
        </Link>
      </main>
    );
  }

  return (
    <main className="flex-1 px-4 sm:px-6 py-10">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-neutral-500 text-sm hover:text-neutral-300"
        >
          <ArrowLeft size={14} /> Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-2 mb-1">
          {editing ? (
            <form onSubmit={saveEdit} className="flex-1 sm:mr-3 space-y-2">
              <input
                className="w-full bg-neutral-900 border border-neutral-800 rounded-md px-3 py-1.5 text-lg font-semibold outline-none focus:border-neutral-600"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
              <input
                className="w-full bg-neutral-900 border border-neutral-800 rounded-md px-3 py-1.5 text-sm outline-none focus:border-neutral-600"
                placeholder="Description (optional)"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />

              <div>
                <label className="text-xs text-neutral-500">
                  When was this actually built?
                </label>

                <input
                  type="date"
                  className="w-full mt-1 bg-neutral-900 border border-neutral-800 rounded-md px-3 py-1.5 text-sm outline-none focus:border-neutral-600 scheme-dark"
                  value={editProjectDate}
                  onChange={(e) => setEditProjectDate(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <button
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium rounded-md px-3 py-1.5"
                >
                  <Check size={13} /> {savingEdit ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-300 px-3 py-1.5"
                >
                  <X size={13} /> Cancel
                </button>
              </div>
            </form>
          ) : (
            <h1 className="text-2xl font-semibold flex items-center gap-2">
              {project.name}
              <button
                onClick={startEditing}
                className="text-neutral-500 hover:text-neutral-200"
                title="Edit name & description"
              >
                <EditIcon size={15} />
              </button>
            </h1>
          )}
          <button
            onClick={togglePublic}
            className={`inline-flex items-center gap-1.5 text-xs rounded-full px-3 py-1.5 border whitespace-nowrap self-start sm:self-auto ${
              project.isPublic
                ? "border-emerald-700 text-emerald-400 bg-emerald-950/40"
                : "border-neutral-700 text-neutral-400"
            }`}
          >
            {project.isPublic ? <Globe size={13} /> : <Lock size={13} />}
            {project.isPublic
              ? "Public — make private"
              : "Private — make public"}
          </button>
        </div>
        {!editing && project.description && (
          <p className="text-neutral-400 text-sm mb-2">{project.description}</p>
        )}
        {!editing && (
          <p className="text-neutral-600 text-xs mb-2">
            {formatProjectDate(project)}
          </p>
        )}
        {project.isPublic && (
          <button
            onClick={copyShareLink}
            className="inline-flex items-center gap-1 text-xs text-emerald-500 hover:underline mb-6"
          >
            {copied === "share-link" ? (
              <Check size={12} />
            ) : (
              <LinkIcon size={12} />
            )}
            {copied === "share-link"
              ? "Link copied!"
              : "Copy public share link"}
          </button>
        )}

        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4 mb-6 mt-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-medium text-sm text-neutral-300 flex items-center gap-1.5">
              <StickyNote size={14} /> Notes
            </h2>
            {!editingNotes && (
              <button
                onClick={() => setEditingNotes(true)}
                className="text-xs text-neutral-500 hover:text-neutral-200"
              >
                {project.notes ? "Edit" : "Add notes"}
              </button>
            )}
          </div>
          {editingNotes ? (
            <div className="space-y-2">
              <textarea
                className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-sm outline-none focus:border-neutral-600 min-h-[100px]"
                placeholder="Anything someone opening this project should know — setup steps, gotchas, context..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <div className="flex gap-2">
                <button
                  onClick={saveNotes}
                  disabled={savingNotes}
                  className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium rounded-md px-3 py-1.5"
                >
                  <Check size={13} /> {savingNotes ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={() => {
                    setNotes(project.notes || "");
                    setEditingNotes(false);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-300 px-3 py-1.5"
                >
                  <X size={13} /> Cancel
                </button>
              </div>
            </div>
          ) : project.notes ? (
            <p className="text-neutral-400 text-sm whitespace-pre-wrap">
              {project.notes}
            </p>
          ) : (
            <p className="text-neutral-600 text-sm">No notes yet.</p>
          )}
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-medium text-sm text-neutral-300 flex items-center gap-1.5">
              <ClipboardPaste size={14} /> Paste .env to import
            </h2>
            <button
              onClick={() => setBulkOpen((v) => !v)}
              className="text-xs text-neutral-500 hover:text-neutral-200"
            >
              {bulkOpen ? "Hide" : "Open"}
            </button>
          </div>
          {bulkOpen && (
            <div className="space-y-2">
              <textarea
                className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-sm font-mono outline-none focus:border-neutral-600 min-h-[140px]"
                placeholder={
                  "DATABASE_URL=postgres://...\nAPI_KEY=sk_live_...\nNODE_ENV=production"
                }
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
              />
              <p className="text-xs text-neutral-600">
                Paste your whole .env file — every KEY=VALUE line becomes a row.
                Comments (#) and blank lines are skipped.
              </p>
              <button
                onClick={handleBulkImport}
                disabled={importing || !bulkText.trim()}
                className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium rounded-md px-3 py-1.5"
              >
                <Plus size={13} />
                {importing ? "Importing..." : "Import all rows"}
              </button>
            </div>
          )}
        </div>

        <form
          onSubmit={handleAddRow}
          className="bg-neutral-900 border border-neutral-800 rounded-lg p-4 mb-8 flex flex-col sm:flex-row gap-3"
        >
          <input
            className="flex-1 bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-sm outline-none focus:border-neutral-600"
            placeholder="Row name (e.g. DATABASE_URL)"
            value={rowName}
            onChange={(e) => setRowName(e.target.value)}
          />
          <input
            className="flex-1 bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-sm outline-none focus:border-neutral-600"
            placeholder="Value"
            value={rowValue}
            onChange={(e) => setRowValue(e.target.value)}
          />
          <button
            disabled={adding}
            className="inline-flex items-center justify-center gap-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2 whitespace-nowrap"
          >
            <Plus size={15} /> {adding ? "Adding..." : "Add row"}
          </button>
        </form>
        {error && <p className="text-red-400 text-sm -mt-6 mb-6">{error}</p>}
        {successMsg && (
          <p className="text-emerald-500 text-sm -mt-6 mb-6">{successMsg}</p>
        )}

        {project.rows.length === 0 ? (
          <p className="text-neutral-500 text-sm">
            No rows yet. Add one above.
          </p>
        ) : (
          <div className="border border-neutral-800 rounded-lg overflow-hidden">
            {project.rows.map((row, i) => (
              <div
                key={row.id}
                className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 px-4 py-3 ${
                  i !== 0 ? "border-t border-neutral-800" : ""
                }`}
              >
                <div className="flex items-center justify-between sm:contents">
                  <span className="font-mono text-sm text-neutral-300 sm:w-1/3 truncate">
                    {row.name}
                  </span>
                  <span className="hidden sm:block flex-1 font-mono text-sm text-neutral-400 truncate">
                    {revealed[row.id]
                      ? row.value
                      : "•".repeat(Math.min(row.value.length || 8, 24))}
                  </span>
                </div>
                <span className="sm:hidden font-mono text-xs text-neutral-400 truncate">
                  {revealed[row.id]
                    ? row.value
                    : "•".repeat(Math.min(row.value.length || 8, 24))}
                </span>
                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <button
                    onClick={() =>
                      setRevealed((r) => ({ ...r, [row.id]: !r[row.id] }))
                    }
                    className="text-neutral-500 hover:text-neutral-200"
                    title={revealed[row.id] ? "Hide" : "Show"}
                  >
                    {revealed[row.id] ? (
                      <EyeOff size={15} />
                    ) : (
                      <Eye size={15} />
                    )}
                  </button>
                  <button
                    onClick={() => copyValue(row.id, row.value)}
                    className="text-neutral-500 hover:text-neutral-200"
                    title="Copy"
                  >
                    {copied === row.id ? (
                      <Check size={15} />
                    ) : (
                      <Copy size={15} />
                    )}
                  </button>
                  <button
                    onClick={() => handleDeleteRow(row.id)}
                    className="text-red-500 hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
