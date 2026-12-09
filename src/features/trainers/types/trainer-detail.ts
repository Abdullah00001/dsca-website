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

/** Highlight stat card shown under a trainer's intro. */
export type TrainerStatItem = {
  value: string;
  label: string;
};

/** Teaching focus item shown in the profile body. */
export type TrainerTeachItem = {
  title: string;
  body: string;
};

/** Media figure block (photo or video preview) inside a trainer story. */
export type TrainerMedia = {
  src: string;
  alt: string;
  caption?: string;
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
    /** Paragraphs rendered before the quote/stats. Supports inline links via parts. */
    parts: ReadonlyArray<
      ReadonlyArray<{
        text: string;
        href?: string;
      }>
    >;
  };
  /** Admin rich-text / Markdown body (preferred over plain intro.parts when set). */
  bodyMarkdown?: string;
  stats?: readonly TrainerStatItem[];
  teaches?: {
    title: string;
    items: readonly TrainerTeachItem[];
  };
  audience?: {
    title: string;
    lead?: string;
    items: readonly string[];
  };
  quote?: {
    paragraphs: readonly string[];
    author: string;
    role: string;
    image: TrainerMedia;
  };
  media?: TrainerMedia;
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
