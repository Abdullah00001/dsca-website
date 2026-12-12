/**
 * @fileoverview Home view coordinator — composes home feature sections.
 * @module features/home/components/home-view
 */

import { Suspense } from "react";
import dynamic from "next/dynamic";
import { getPublicBlogArticles } from "@/features/blog/lib/blog-public";
import { HeroSection } from "@/features/home/components/hero-section";
import { HomeMarquee } from "@/features/home/components/home-marquee";
import { mapHomeBlogPosts } from "@/features/home/lib/blog-content";
import { getHomeGallery } from "@/features/gallery/lib/gallery-public";
import { getHomeTrainers } from "@/features/trainers/lib/trainers-public";
import { PAGE_CTA_ENROLL } from "@/libs/page-cta";
import { getGoogleReviewSummary } from "@/libs/google-reviews";
import styles from "@/features/home/styles/home-view.module.css";

const IsoSection = dynamic(() =>
  import("@/features/home/components/iso-section").then((m) => m.IsoSection),
);
const OnboardSection = dynamic(() =>
  import("@/features/home/components/onboard-section").then(
    (m) => m.OnboardSection,
  ),
);
const CoursesSection = dynamic(() =>
  import("@/features/home/components/courses-section").then(
    (m) => m.CoursesSection,
  ),
);
const CountdownSection = dynamic(() =>
  import("@/features/home/components/countdown-section").then(
    (m) => m.CountdownSection,
  ),
);
const TrainersSection = dynamic(() =>
  import("@/features/home/components/trainers-section").then(
    (m) => m.TrainersSection,
  ),
);
const WhySection = dynamic(() =>
  import("@/features/home/components/why-section").then((m) => m.WhySection),
);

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
 * Marquee with the live Google line. The hero above this does not wait on it.
 *
 * @returns Home ticker.
 */
async function LiveMarquee() {
  const google = await getGoogleReviewSummary();
  return <HomeMarquee google={google} />;
}

/**
 * Stats and reviews once the listing summary is ready.
 *
 * @returns Trust and reviews bands.
 */
async function LiveRatings() {
  const google = await getGoogleReviewSummary();
  return (
    <>
      <TrustSection google={google} />
      <ReviewsSection google={google} />
    </>
  );
}

/**
 * Trainers band — own await so hero HTML can stream first.
 */
async function HomeTrainersBand() {
  const trainers = await getHomeTrainers();
  return <TrainersSection trainers={trainers} />;
}

/**
 * Gallery band — own await so hero HTML can stream first.
 */
async function HomeGalleryBand() {
  const homeGallery = await getHomeGallery();
  return (
    <GallerySection
      filters={homeGallery.filters}
      items={homeGallery.items}
    />
  );
}

/**
 * Blog band — own await so hero HTML can stream first.
 */
async function HomeBlogBand() {
  const publicArticles = await getPublicBlogArticles();
  const blogPosts = mapHomeBlogPosts(publicArticles);
  return <BlogSection posts={blogPosts} />;
}

/**
 * Home landing composition. Hero streams immediately; below-fold data
 * loads in nested async children.
 *
 * @returns Home page view.
 */
export async function HomeView() {
  return (
    <div className={styles.page}>
      <HeroSection />
      <Suspense fallback={<HomeMarquee />}>
        <LiveMarquee />
      </Suspense>
      <IsoSection />
      <OnboardSection />
      <CoursesSection />
      <CountdownSection />
      <Suspense fallback={null}>
        <HomeTrainersBand />
      </Suspense>
      <WhySection />
      <Suspense
        fallback={
          <>
            <TrustSection />
            <ReviewsSection />
          </>
        }
      >
        <LiveRatings />
      </Suspense>
      <Suspense fallback={null}>
        <HomeGalleryBand />
      </Suspense>
      <AreasSection />
      <MapSection />
      <VideoSection />
      <Suspense fallback={null}>
        <HomeBlogBand />
      </Suspense>
      <FaqSection />
      <EnrolSection />
      <PageCta content={PAGE_CTA_ENROLL} marqueeReverse={false} />
    </div>
  );
}
