/**
 * @fileoverview Gallery copy deck, 16 captioned photos, and course links for /gallery.
 * @module features/gallery/lib/gallery-content
 */

import { PHOTO, WHATSAPP, coursePath } from "@/libs/catalog";
import type { PageCtaContent } from "@/libs/page-cta";

export type GalleryCategory =
  | "All"
  | "Hands-on Practice"
  | "Student Work"
  | "Campus & Equipment"
  | "Student Workshop & Events"
  | "Certificate";

export type GalleryShot = {
  id: string;
  sectionId: "hands-on" | "student-work" | "campus" | "events";
  category: Exclude<GalleryCategory, "All">;
  caption: string;
  alt: string;
  src: string;
};

export type GallerySectionMeta = {
  id: GalleryShot["sectionId"];
  titleLead: string;
  titleAccent: string;
  intro: string;
};

export const GALLERY_SEO = {
  title: "Gallery | Barista Training in Dhaka | DSCA",
  description:
    "See how students train at DSCA in Farmgate: espresso machines, latte art practice, workshops and certificate days. Book a campus visit.",
} as const;

export const GALLERY_HERO = {
  crumbs: [
    { label: "Home", href: "/" },
    { label: "Gallery" },
  ],
  titleLead: "See How Baristas Train at",
  titleAccent: "DSCA",
  subhead:
    "Real espresso machines, real milk and small practice groups. Browse photos from our Farmgate training lab, from the first shot to certificate day.",
  primaryCta: { label: "Book a Campus Visit", href: "/contact" },
  secondaryCta: { label: "Explore Barista Courses", href: "/courses" },
} as const;

export const GALLERY_TRUST_STRIP = [
  { label: "Certification", value: "ISO 9001:2015 Certified Institute" },
  { label: "Environment", value: "Hands-on training in a working cafe setup" },
  { label: "Location", value: "Farmgate, Dhaka" },
] as const;

export const GALLERY_FILTERS: readonly GalleryCategory[] = [
  "All",
  "Hands-on Practice",
  "Student Workshop & Events",
  "Certificate",
  "Student Work",
  "Campus & Equipment",
] as const;

export const GALLERY_SECTIONS: readonly GallerySectionMeta[] = [
  {
    id: "hands-on",
    titleLead: "Hands-on",
    titleAccent: "practice",
    intro:
      "Every DSCA course is built around practice. Students pull shots, steam milk and clean the machine in a working cafe setup, with a trainer at their shoulder.",
  },
  {
    id: "student-work",
    titleLead: "Student",
    titleAccent: "work",
    intro:
      "Latte art, flat whites and cold drinks made by students during and after their courses.",
  },
  {
    id: "campus",
    titleLead: "Campus and",
    titleAccent: "equipment",
    intro:
      "A look at the training lab on Indira Road, Farmgate: professional espresso machines, grinders and brewing tools that students use from day one.",
  },
  {
    id: "events",
    titleLead: "Workshops, events and",
    titleAccent: "certificate days",
    intro: "Workshops, guest sessions and certificate handovers from past batches.",
  },
] as const;

export const GALLERY_SHOTS: readonly GalleryShot[] = [
  {
    id: "shot-1",
    sectionId: "hands-on",
    category: "Hands-on Practice",
    caption: "Student pulling an espresso shot on the group head.",
    alt: "Barista student pulling an espresso shot at DSCA in Farmgate, Dhaka.",
    src: PHOTO.bar,
  },
  {
    id: "shot-2",
    sectionId: "hands-on",
    category: "Hands-on Practice",
    caption: "Trainer correcting milk steaming technique.",
    alt: "DSCA trainer guiding a student on milk steaming.",
    src: PHOTO.staff,
  },
  {
    id: "shot-3",
    sectionId: "hands-on",
    category: "Hands-on Practice",
    caption: "Grinder calibration practice.",
    alt: "Students adjusting a coffee grinder during barista training in Dhaka.",
    src: PHOTO.staff2,
  },
  {
    id: "shot-4",
    sectionId: "hands-on",
    category: "Hands-on Practice",
    caption: "Cleaning and machine care session.",
    alt: "Student cleaning an espresso machine during a DSCA class.",
    src: "/assets/academy/2.webp",
  },
  {
    id: "shot-5",
    sectionId: "student-work",
    category: "Student Work",
    caption: "First rosetta poured by a Barista Professional student.",
    alt: "Latte art rosetta poured by a DSCA student.",
    src: PHOTO.int1,
  },
  {
    id: "shot-6",
    sectionId: "student-work",
    category: "Student Work",
    caption: "Final practical drink line-up.",
    alt: "Espresso drinks made by DSCA students on the final practical day.",
    src: "/assets/courses/10_days.webp",
  },
  {
    id: "shot-7",
    sectionId: "student-work",
    category: "Student Work",
    caption: "Iced drink plating practice.",
    alt: "Iced coffee drinks prepared by barista students in Dhaka.",
    src: "/assets/courses/3_days.webp",
  },
  {
    id: "shot-8",
    sectionId: "student-work",
    category: "Student Work",
    caption: "Latte art swan from a student.",
    alt: "Latte art swan made during DSCA training.",
    src: "/assets/courses/15_days.webp",
  },
  {
    id: "shot-9",
    sectionId: "campus",
    category: "Campus & Equipment",
    caption: "The main training bar.",
    alt: "DSCA training bar with professional espresso machines in Farmgate.",
    src: PHOTO.hall,
  },
  {
    id: "shot-10",
    sectionId: "campus",
    category: "Campus & Equipment",
    caption: "Brewing station with pour-over and filter tools.",
    alt: "Manual brewing equipment at DSCA training lab.",
    src: "/assets/courses/22_days.webp",
  },
  {
    id: "shot-11",
    sectionId: "campus",
    category: "Campus & Equipment",
    caption: "Classroom area for theory sessions.",
    alt: "DSCA classroom where coffee theory is taught.",
    src: PHOTO.lounge,
  },
  {
    id: "shot-12",
    sectionId: "campus",
    category: "Campus & Equipment",
    caption: "Building entrance, Kazi & Chitra Square, Lift-5.",
    alt: "Entrance to Dhaka Specialty Coffee Academy at Indira Road, Farmgate.",
    src: "/assets/academy/7.webp",
  },
  {
    id: "shot-13",
    sectionId: "events",
    category: "Certificate",
    caption: "Certificate handover day.",
    alt: "DSCA students receiving barista course certificates.",
    src: PHOTO.cert,
  },
  {
    id: "shot-14",
    sectionId: "events",
    category: "Student Workshop & Events",
    caption: "Weekend workshop.",
    alt: "Coffee workshop at Dhaka Specialty Coffee Academy.",
    src: "/assets/academy/5.webp",
  },
  {
    id: "shot-15",
    sectionId: "events",
    category: "Certificate",
    caption: "Group photo after the final practical.",
    alt: "DSCA batch group photo after completing a barista course.",
    src: "/assets/academy/3.webp",
  },
  {
    id: "shot-16",
    sectionId: "events",
    category: "Student Workshop & Events",
    caption: "Guest coffee session at DSCA.",
    alt: "Guest coffee session at DSCA.",
    src: "/assets/academy/4.webp",
  },
] as const;

export const GALLERY_PRACTICE = {
  eyebrow: "From photo to practice",
  titleLead: "Ready to Stand Behind the",
  titleAccent: "Machine?",
  body: "Pick the course that fits where you are today. Each one ends with a DSCA certificate you can verify online.",
  courses: [
    { name: "Barista Intermediate", duration: "3 days", href: coursePath("intermediate") },
    { name: "Barista Professional", duration: "10 days", href: coursePath("professional") },
    { name: "DSCA Barista Starter Pack", duration: "15 days", href: coursePath("starter") },
    { name: "Barista Advance Professional", duration: "22 days", href: coursePath("advance") },
  ],
  ctaLabel: "See all barista courses",
  ctaHref: "/courses",
} as const;

export const GALLERY_VISIT = {
  eyebrow: "Campus tour",
  titleLead: "Visit the Lab Before You",
  titleAccent: "Enroll",
  body: "Stand at the bar, meet a trainer and ask your questions in person. We are open Saturday to Friday, 9:00 am to 9:00 pm.",
  address:
    "House 34/A, Indira Road, Farmgate (Kazi & Chitra Square, Lift-5 | Next to Kutubbag Darbar Sharif), Dhaka-1215, Bangladesh",
  hotlineLabel: "(+880) 181054-5545",
  hotlineHref: "tel:+8801810545545",
  ctaLabel: "Book a Campus Visit",
  ctaHref: "/contact",
  photo: PHOTO.bar,
  photoAlt: "DSCA coffee training bar on Indira Road, Farmgate",
} as const;

export const GALLERY_PAGE_CTA: PageCtaContent = {
  eyebrow: "Next step",
  titleBefore: "Your First Shot Starts",
  titleAccent: "Here",
  body: "Book a visit, or message us to find the next batch date.",
  cta: { label: "Book a Campus Visit", href: "/contact" },
  secondary: { label: "Message Us on WhatsApp", href: WHATSAPP },
} as const;

