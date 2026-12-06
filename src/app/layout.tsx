import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { resume } from "@/content/resume";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? resume.siteUrl;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Emandi Chharan — AI/ML Engineer",
    template: "%s — Emandi Chharan",
  },
  description:
    "Computer Science Engineering student building applied machine learning and Generative AI systems. Explore SentinelPay, a leakage-safe credit risk pipeline, and the Zepto Product RAG Assistant.",
  applicationName: "Emandi Chharan Portfolio",
  authors: [{ name: resume.name, url: siteUrl }],
  creator: resume.name,
  publisher: resume.name,
  category: "technology",
  keywords: [
    "Emandi Chharan",
    "AI/ML Engineer",
    "Machine Learning",
    "Generative AI",
    "Retrieval-Augmented Generation",
    "Python",
    "PyTorch",
    "scikit-learn",
    "LangChain",
    "ChromaDB",
    "Portfolio",
    "Computer Science",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Emandi Chharan — AI/ML Engineer",
    title: "Emandi Chharan — AI/ML Engineer",
    description:
      "Applied machine learning and Generative AI systems. Explore an interactive 3D portfolio built around two end-to-end projects.",
    images: [
      {
        url: `${basePath}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Emandi Chharan — AI/ML Engineer portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Emandi Chharan — AI/ML Engineer",
    description:
      "Applied machine learning and Generative AI systems, told through an interactive 3D AI energy core.",
    images: [`${basePath}/opengraph-image.png`],
  },
  icons: {
    icon: [{ url: `${basePath}/icon.svg`, type: "image/svg+xml" }],
    apple: [{ url: `${basePath}/apple-icon.png`, sizes: "180x180", type: "image/png" }],
  },
  manifest: `${basePath}/manifest.webmanifest`,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
