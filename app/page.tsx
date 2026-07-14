"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, Copy, Lock, Globe, ClipboardPaste, StickyNote, ArrowRight } from "lucide-react";

const MOCK_ROWS = [
  { name: "DATABASE_URL", value: "postgres://prod-db.internal:5432/app" },
  { name: "STRIPE_SECRET_KEY", value: "sk_live_51H8x...9fQ2" },
  { name: "PORT", value: "3000" },
];

function MockRowTable() {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  return (
    <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-2xl shadow-black/40">
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800">
        <span className="text-sm font-medium text-neutral-200">payments-api</span>
        <span className="inline-flex items-center gap-1 text-xs text-neutral-500 rounded-full border border-neutral-700 px-2 py-0.5">
          <Lock size={11} /> Private
        </span>
      </div>
      {MOCK_ROWS.map((row, i) => (
        <div
          key={row.name}
          className={`flex items-center gap-3 px-4 py-3 ${i !== 0 ? "border-t border-neutral-800" : ""}`}
        >
          <span className="font-mono text-xs text-neutral-300 w-2/5 truncate">{row.name}</span>
          <span className="flex-1 font-mono text-xs text-neutral-500 truncate">
            {revealed[i] ? row.value : "•".repeat(18)}
          </span>
          <button
            onClick={() => setRevealed((r) => ({ ...r, [i]: !r[i] }))}
            className="text-neutral-600 hover:text-neutral-300"
          >
            {revealed[i] ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
          <Copy size={13} className="text-neutral-600 hover:text-neutral-300 cursor-pointer" />
        </div>
      ))}
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="px-6 pt-20 pb-24">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="font-mono text-xs text-emerald-500 mb-4">$ env-vault init</p>
            <h1 className="text-4xl sm:text-5xl font-semibold leading-tight mb-5">
              Every project&apos;s details,
              <br />
              in one place you control.
            </h1>
            <p className="text-neutral-400 text-lg mb-8 max-w-md">
              Env vars, config, credentials, setup notes — organized per project,
              hidden by default, and shareable with one link when you need it.
            </p>
            <div className="flex items-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-md px-6 py-3"
              >
                Get started free <ArrowRight size={16} />
              </Link>
              <Link
                href="/login"
                className="border border-neutral-700 hover:border-neutral-500 text-neutral-200 font-medium rounded-md px-6 py-3"
              >
                Log in
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <MockRowTable />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-20 border-t border-neutral-900">
        <div className="max-w-5xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <ClipboardPaste className="text-emerald-500 mb-3" size={20} />
              <h3 className="font-medium mb-1">Paste your whole .env</h3>
              <p className="text-neutral-500 text-sm">
                Drop in your entire file — every KEY=VALUE line becomes a row instantly.
              </p>
            </div>
            <div>
              <Lock className="text-emerald-500 mb-3" size={20} />
              <h3 className="font-medium mb-1">Private by default</h3>
              <p className="text-neutral-500 text-sm">
                Nothing is visible to anyone else until you decide otherwise.
              </p>
            </div>
            <div>
              <Globe className="text-emerald-500 mb-3" size={20} />
              <h3 className="font-medium mb-1">Share with one link</h3>
              <p className="text-neutral-500 text-sm">
                Flip a project public and hand teammates a link — no invite flow needed.
              </p>
            </div>
            <div>
              <StickyNote className="text-emerald-500 mb-3" size={20} />
              <h3 className="font-medium mb-1">Notes for context</h3>
              <p className="text-neutral-500 text-sm">
                Leave setup steps or gotchas so whoever opens it next isn&apos;t guessing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-6 py-20 border-t border-neutral-900">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-semibold mb-3">Stop hunting through old Slack threads.</h2>
          <p className="text-neutral-400 mb-8">
            Every project you build gets a home — and a link, if you want to share it.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-md px-6 py-3"
          >
            Create your first project <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}