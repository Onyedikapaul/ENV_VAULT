import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-900 px-6 py-8">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Image src="/logo.png" alt="Env Vault" width={22} height={22} />
          <span className="text-sm text-neutral-400">
            Env Vault — keep every project&apos;s details in one place.
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs text-neutral-600">
          <span>© {year} Env Vault</span>
          <Link
            href="https://paulcodes.pro"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-neutral-300"
          >
            Built by Paulcodes
          </Link>
        </div>
      </div>
    </footer>
  );
}
