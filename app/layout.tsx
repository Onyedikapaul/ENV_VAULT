import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Update this once you have a real domain — it's used to resolve
// relative URLs (like the OG image) into absolute ones.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Env Vault — organize and share your project details",
    template: "%s · Env Vault",
  },
  description:
    "Store env vars, config, credentials, and setup notes for every project. Private by default, shareable with one link.",
  keywords: [
    "env vars",
    "environment variables",
    "project config",
    "developer tools",
    "secrets manager",
  ],
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "Env Vault — organize and share your project details",
    description:
      "Store env vars, config, credentials, and setup notes for every project. Private by default, shareable with one link.",
    url: siteUrl,
    siteName: "Env Vault",
    images: ["/logo.png"],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Env Vault — organize and share your project details",
    description:
      "Store env vars, config, credentials, and setup notes for every project. Private by default, shareable with one link.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-neutral-950 text-neutral-100">
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
