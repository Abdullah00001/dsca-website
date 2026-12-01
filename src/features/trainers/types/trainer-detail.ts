/**
 * @fileoverview Trainer profile detail document.
 * @module features/trainers/types/trainer-detail
 */

/** Link rendered as a button or inline CTA. */
export type TrainerDetailLink = {
  label: string;
  href: string;
};

/** One breadcrumb item; current page omits `href`. */
export type TrainerDetailCrumb = {
  label: string;
  href?: string;
};

/** Rich trainer profile copy + schema metadata. */
export type TrainerDetail = {
  slug: string;
  meta: {
    title: string;
    description: string;
  };
  hero: {
    crumbs: readonly TrainerDetailCrumb[];
    role: string;
    title: string;
    /** Substring inside `title` emphasized in serif italic. */
    accent?: string;
    sub: string;
    cta: TrainerDetailLink;
  };
  intro: {
    title: string;
    /** Paragraphs rendered before the quote. Supports inline links via parts. */
    parts: ReadonlyArray<
      ReadonlyArray<{
        text: string;
        href?: string;
      }>
    >;
  };
  quote: {
    paragraphs: readonly string[];
    author: string;
    role: string;
    image: {
      src: string;
      alt: string;
      caption?: string;
    };
  };
  visit: {
    title: string;
    body: string;
    addressLabel: string;
    address: string;
    hoursLabel: string;
    hours: string;
    phoneLabel: string;
    phone: string;
    phoneHref: string;
    cta: TrainerDetailLink;
    links: readonly TrainerDetailLink[];
  };
  faq: {
    title: string;
    items: readonly (readonly [string, string])[];
  };
  related: {
    title: string;
    cta: TrainerDetailLink;
    roles: Record<string, string>;
  };
  schema: {
    jobTitle: string;
    isFounder?: boolean;
    knowsAbout: readonly string[];
    sameAs?: readonly string[];
  };
};

