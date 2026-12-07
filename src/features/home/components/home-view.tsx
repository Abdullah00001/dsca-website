/**
 * @fileoverview Home view coordinator — composes home feature sections.
 * @module features/home/components/home-view
 */

import dynamic from "next/dynamic";
import { CoursesSection } from "@/features/home/components/courses-section";
import { HeroSection } from "@/features/home/components/hero-section";
import { HomeMarquee } from "@/features/home/components/home-marquee";
import { CountdownSection } from "@/features/home/components/countdown-section";
import { IsoSection } from "@/features/home/components/iso-section";
import { OnboardSection } from "@/features/home/components/onboard-section";
import { TrainersSection } from "@/features/home/components/trainers-section";
import { WhySection } from "@/features/home/components/why-section";
import { PAGE_CTA_ENROLL } from "@/libs/page-cta";
import { getGoogleReviewSummary } from "@/libs/google-reviews";
import styles from "@/features/home/styles/home-view.module.css";

const TrustSection = dynamic(() =>
  import("@/features/home/components/trust-section").then((m) => m.TrustSection),
);
const ReviewsSection = dynamic(() =>
  import("@/features/home/components/reviews-section").then(
    (m) => m.ReviewsSection,
  ),
);
const GallerySection = dynamic(() =>
  import("@/features/home/components/gallery-section").then(
    (m) => m.GallerySection,
  ),
);
const AreasSection = dynamic(() =>
  import("@/features/home/components/areas-section").then((m) => m.AreasSection),
);
const MapSection = dynamic(() =>
  import("@/features/home/components/map-section").then((m) => m.MapSection),
);
const VideoSection = dynamic(() =>
  import("@/features/home/components/video-section").then((m) => m.VideoSection),
);
const BlogSection = dynamic(() =>
  import("@/features/home/components/blog-section").then((m) => m.BlogSection),
);
const FaqSection = dynamic(() =>
  import("@/features/home/components/faq-section").then((m) => m.FaqSection),
);
const EnrolSection = dynamic(() =>
  import("@/features/home/components/enrol-section").then((m) => m.EnrolSection),
);
const PageCta = dynamic(() =>
  import("@/components/ui/page-cta").then((m) => m.PageCta),
);

/**
 * Home landing composition. Additional sections mount beneath the hero
 * as the feature grows.
 *
 * @returns Home page view.
 */
export async function HomeView() {
  const google = await getGoogleReviewSummary();

  return (
    <div className={styles.page}>
      <HeroSection />
      <HomeMarquee google={google} />
      <IsoSection />
      <OnboardSection />
      <CoursesSection />
      <CountdownSection />
      <TrainersSection />
      <WhySection />
      <TrustSection google={google} />
      <ReviewsSection google={google} />
      <GallerySection />
      <AreasSection />
      <MapSection />
      <VideoSection />
      <BlogSection />
      <FaqSection />
      <EnrolSection />
      <PageCta content={PAGE_CTA_ENROLL} marqueeReverse={false} />
    </div>
  );
}
