import type { ReactNode } from "react";
import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Serif,
  Figtree,
} from "next/font/google";
import { SiteShell } from "@/components/layout";
import { formatGoogleRating } from "@/libs/google-rating";
import { getGoogleReviewSummary } from "@/libs/google-reviews";
import { constructMetadata, getOrganizationJsonLd } from "@/libs/seo";
import "./globals.css";

const bricolageGrotesque = Bricolage_Grotesque({
  // Distinct from token `--font-display` so @theme cannot overwrite the face.
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "800"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const google = await getGoogleReviewSummary();
  const reviews = google
    ? ` ${formatGoogleRating(google.rating)} from ${google.count} Google reviews.`
    : "";

  return {
    ...constructMetadata({
      title: "Barista Course in Dhaka | ISO-Certified Training at DSCA",
      description: `ISO-certified barista courses in Farmgate, Dhaka. Commercial espresso machines, small batches of twelve, and job placement support.${reviews}`,
    }),
    manifest: "/site.webmanifest",
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  const jsonLd = getOrganizationJsonLd();

  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${bricolageGrotesque.variable} ${instrumentSerif.variable} ${figtree.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var t=localStorage.getItem("dsca-theme");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);}}catch{}',
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-fg">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
