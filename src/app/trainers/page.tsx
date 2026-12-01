/**
 * @fileoverview Trainers pillar (/trainers).
 */

import type { Metadata } from "next";
import { TrainersView } from "@/features/trainers";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import { TRAINERS, trainerPath } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

export const metadata: Metadata = constructMetadata({
  title: TRAINER_PILLAR.meta.title,
  description: TRAINER_PILLAR.meta.description,
  canonicalUrl: `${SITE_URL}/trainers`,
});

const trainerJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ItemList",
      name: "DSCA trainers",
      itemListElement: TRAINERS.map((trainer, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${SITE_URL}${trainerPath(trainer)}`,
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: "Trainers",
          item: `${SITE_URL}/trainers`,
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: TRAINER_PILLAR.faq.items.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

/**
 * Trainers pillar.
 *
 * @returns Pillar view and JSON-LD.
 */
export default function TrainersPillarPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(trainerJsonLd) }}
      />
      <TrainersView />
    </>
  );
}

