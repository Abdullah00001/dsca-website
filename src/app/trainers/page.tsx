/**
 * @fileoverview Trainers pillar (/trainers).
 */

import type { Metadata } from "next";
import { TrainersView } from "@/features/trainers";
import { TRAINER_PILLAR } from "@/features/trainers/lib/pillar-content";
import { getPublicTrainers } from "@/features/trainers/lib/trainers-public";
import { trainerPath } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: TRAINER_PILLAR.meta.title,
  description: TRAINER_PILLAR.meta.description,
  canonicalUrl: `${SITE_URL}/trainers`,
});

/**
 * Trainers pillar.
 */
export default async function TrainersPillarPage() {
  const trainers = await getPublicTrainers();

  const trainerJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "DSCA trainers",
        itemListElement: trainers.map((trainer, index) => ({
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
