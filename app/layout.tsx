import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "vector-yflc.dhyantanna.chatgpt.site";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  const origin = new URL(`${protocol}://${host}`);
  const socialImage = new URL("/og.png", origin).toString();

  return {
    metadataBase: origin,
    title: {
      default: "VECTOR — A financial life simulator",
      template: "%s · VECTOR",
    },
    description:
      "An eight-week money challenge about cash flow, trade-offs, resilience, and discovering your financial type.",
    applicationName: "VECTOR",
    openGraph: {
      title: "VECTOR — Your money. Your moves.",
      description:
        "Eight weeks, two moves each, and one emerging financial type. A pixel-art money challenge from YFLC.",
      type: "website",
      images: [
        {
          url: socialImage,
          width: 1731,
          height: 909,
          alt: "VECTOR — 8 weeks, 2 moves, what's your money type?",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "VECTOR — Your money. Your moves.",
      description:
        "Eight weeks, two moves each, and one emerging financial type.",
      images: [socialImage],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
