/**
 * @fileoverview Trainer profile route (/trainers/[slug]).
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrainerView } from "@/features/trainers";
import { getTrainerDetail } from "@/features/trainers/services/trainers.service";
import { TRAINERS, TRAINER_IMAGE, findBySlug, trainerPath } from "@/libs/catalog";
import { SITE_URL, constructMetadata } from "@/libs/seo";

/**
 * Prebuilds one page per trainer.
 *
 * @returns Static params.
 */
export function generateStaticParams() {
  return TRAINERS.map((trainer) => ({ slug: trainer.slug }));
}

/**
 * Trainer metadata from the detailed profile document.
 *
 * @param props - Route params.
 * @returns Metadata.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const trainer = findBySlug(TRAINERS, slug);
  if (!trainer) return {};

  const detail = getTrainerDetail(slug);
  const title = detail?.meta.title ?? `${trainer.n} — ${trainer.r} | DSCA`;
  const description = detail?.meta.description ?? trainer.b;
  const image = TRAINER_IMAGE[trainer.id];

  return constructMetadata({
    title,
    description,
    image: image ? `${SITE_URL}${image}` : undefined,
    canonicalUrl: `${SITE_URL}${trainerPath(trainer)}`,
  });
}

/**
 * Trainer profile with Person, BreadcrumbList, and FAQPage JSON-LD.
 *
 * @param props - Route params.
 * @returns Trainer view and structured data.
 */
export default async function TrainerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trainer = findBySlug(TRAINERS, slug);
  if (!trainer) notFound();

  const detail = getTrainerDetail(slug);
  const canonical = `${SITE_URL}${trainerPath(trainer)}`;
  const imagePath = TRAINER_IMAGE[trainer.id];
  const orgRef = { "@id": `${SITE_URL}/#organization` };

  const personNode: Record<string, unknown> = {
    "@type": "Person",
    "@id": `${canonical}/#person`,
    name: trainer.n,
    jobTitle: detail?.schema.jobTitle ?? trainer.r,
    url: canonical,
    ...(imagePath ? { image: `${SITE_URL}${imagePath}` } : {}),
    worksFor: orgRef,
    ...(detail?.schema.isFounder ? { founder: orgRef } : {}),
    knowsAbout: detail?.schema.knowsAbout ?? trainer.f,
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
          name: trainer.n,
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
      <TrainerView trainer={trainer} />
    </>
  );
}

