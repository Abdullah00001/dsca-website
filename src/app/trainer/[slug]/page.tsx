/**
 * @fileoverview Trainer profile route.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrainerView } from "@/features/trainers";
import { TRAINERS, findBySlug, trainerPath } from "@/libs/catalog";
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
 * Trainer metadata.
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
  return constructMetadata({
    title: `${trainer.n} | DSCA Trainers`,
    description: trainer.b,
    canonicalUrl: `${SITE_URL}${trainerPath(trainer)}`,
  });
}

/**
 * Trainer profile.
 *
 * @param props - Route params.
 * @returns Trainer view.
 */
export default async function TrainerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trainer = findBySlug(TRAINERS, slug);
  if (!trainer) notFound();
  return <TrainerView trainer={trainer} />;
}
