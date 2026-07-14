import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="flex-1 px-6 py-20">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-4xl font-semibold mb-4">
          Keep your project details in one place.
        </h1>
        <p className="text-neutral-400 text-lg mb-10">
          Env Vault lets you organize the details of every project you build —
          env vars, config, credentials, notes — and share them however you
          want. Keep a project fully private, or make it public with a link
          anyone can open.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/register"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-md px-6 py-3"
          >
            Get started free
          </Link>
          <Link
            href="/login"
            className="border border-neutral-700 hover:border-neutral-500 text-neutral-200 font-medium rounded-md px-6 py-3"
          >
            Log in
          </Link>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 mt-20 text-left">
          <div>
            <h3 className="font-medium mb-1">Organize by project</h3>
            <p className="text-neutral-500 text-sm">
              Every project gets its own row-based table of details.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-1">Public or private</h3>
            <p className="text-neutral-500 text-sm">
              Flip a switch to share a project publicly, or keep it locked to you.
            </p>
          </div>
          <div>
            <h3 className="font-medium mb-1">Shareable profile</h3>
            <p className="text-neutral-500 text-sm">
              Your public projects show up on your own profile page, ready to share.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
