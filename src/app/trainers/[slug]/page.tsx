/**
 * @fileoverview Trainer profile route (/trainers/[slug]).
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrainerView } from "@/features/trainers";
import {
  getPublicTrainers,
  resolvePublicTrainer,
} from "@/features/trainers/lib/trainers-public";
import { trainerPath } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const trainer = await resolvePublicTrainer(slug);
  if (!trainer) return {};

  const title =
    trainer.detail?.meta.title ?? `${trainer.name} — ${trainer.role} | DSCA`;
  const description = trainer.detail?.meta.description ?? trainer.bio;
  const image = trainer.image.startsWith("http")
    ? trainer.image
    : trainer.image
      ? `${SITE_URL}${trainer.image}`
      : undefined;

  return constructMetadata({
    title,
    description,
    image,
    canonicalUrl: `${SITE_URL}${trainerPath(trainer)}`,
  });
}

/**
 * Trainer profile with Person, BreadcrumbList, and FAQPage JSON-LD.
 */
export default async function TrainerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trainer = await resolvePublicTrainer(slug);
  if (!trainer) notFound();

  const relatedTrainers = await getPublicTrainers();
  const detail = trainer.detail;
  const canonical = `${SITE_URL}${trainerPath(trainer)}`;
  const imagePath = trainer.image;
  const orgRef = { "@id": `${SITE_URL}/#organization` };

  const personNode: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${canonical}/#person`,
    name: trainer.name,
    jobTitle: detail?.schema.jobTitle ?? trainer.role,
    url: canonical,
    ...(imagePath
      ? {
          image: imagePath.startsWith("http")
            ? imagePath
            : `${SITE_URL}${imagePath}`,
        }
      : {}),
    worksFor: orgRef,
    ...(detail?.schema.isFounder ? { founder: orgRef } : {}),
    knowsAbout: detail?.schema.knowsAbout ?? trainer.focus,
    ...(detail?.schema.sameAs?.length ? { sameAs: detail.schema.sameAs } : {}),
  };

  const graph: Record<string, unknown>[] = [
    personNode,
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
        {
          "@type": "ListItem",
          position: 3,
          name: trainer.name,
          item: canonical,
        },
      ],
    },
  ];

  if (detail?.faq.items.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: detail.faq.items.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": graph,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TrainerView trainer={trainer} relatedTrainers={relatedTrainers} />
    </>
  );
}
