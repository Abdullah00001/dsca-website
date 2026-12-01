/**
 * @fileoverview Copy deck and structured links for /sca-certification.
 * @module features/sca-certification/lib/sca-content
 */

import { PHOTO, coursePath } from "@/libs/catalog";
import type { PageCtaContent } from "@/libs/page-cta";

export const SCA_WHATSAPP =
  "https://wa.me/8801810545545?text=Hi%20DSCA%2C%20I%20want%20to%20know%20which%20SCA%20course%20fits%20me";

export const SCA_SEO = {
  title: "SCA Certification in Bangladesh | DSCA Dhaka",
  description:
    "Learn what SCA certification is, why cafes value it, and how DSCA in Dhaka prepares you for barista work in Bangladesh or part-time cafe jobs abroad.",
} as const;

export const SCA_HERO = {
  crumbs: [
    { label: "Home", href: "/" },
    { label: "SCA Certification" },
  ],
  titleLead: "SCA Certification at DSCA: A Barista Credential That",
  titleAccent: "Travels With You",
  subhead:
    "Earn an SCA certificate in Dhaka. Use it to start a barista career in Bangladesh, or to land part-time cafe work while you study abroad.",
  primaryCta: { label: "Download your Certificate", href: "/certificate" },
  secondaryCta: { label: "Message on WhatsApp", href: SCA_WHATSAPP },
  trust: ["Taught by Authorized SCA Trainers"],
} as const;

export const SCA_WHAT = {
  eyebrow: "Coffee Skills Program",
  titleLead: "What is",
  titleAccent: "SCA certification?",
  paragraphs: [
    "SCA certification is a certificate issued by the Specialty Coffee Association (SCA), a nonprofit that represents coffee professionals from farm to cafe. You earn it by completing an SCA course with an Authorized SCA Trainer and passing a practical exam and a written exam.",
    "Barista Skills, the track most DSCA students take, has three levels: Foundation, Intermediate and Professional. SCA also offers modules in Brewing, Green Coffee, Roasting and Sensory Skills, plus an Introduction to Coffee course. Each certificate counts toward an SCA Skills Diploma, so you can keep adding to it as your career grows.",
  ],
  callout:
    "A certificate tells an employer one useful thing: someone outside the school tested you against a published standard.",
  levels: ["Foundation", "Intermediate", "Professional"],
  otherModules: [
    "Brewing",
    "Green Coffee",
    "Roasting",
    "Sensory Skills",
    "Introduction to Coffee",
  ],
} as const;

export const SCA_TRACKS = {
  eyebrow: "Two paths, one standard",
  titleLead: "Pick your",
  titleAccent: "track",
  lead: "Most DSCA students want one of two things. Read the one that sounds like you, or both.",
  items: [
    {
      id: "home",
      target: "#track-bangladesh",
      tag: "Track 01 · Local career",
      title: "Starting a career in Bangladesh",
      body: "You want a barista job in Dhaka or another city, or you plan to open your own coffee counter one day.",
      jump: "Jump to: Why SCA helps you at home",
      tone: "paper" as const,
    },
    {
      id: "abroad",
      target: "#track-abroad",
      tag: "Track 02 · Study abroad",
      title: "Studying abroad and working part-time",
      body: "You have a student place or a plan to apply abroad and want a cafe job that fits around classes.",
      jump: "Jump to: Why SCA helps you abroad",
      tone: "forest" as const,
    },
  ],
} as const;

export const SCA_BANGLADESH = {
  id: "track-bangladesh",
  eyebrow: "Track 01 · In Bangladesh",
  titleLead: "Why SCA certification helps you",
  titleAccent: "in Bangladesh",
  photo: PHOTO.staff2,
  photoAlt: "DSCA barista trainee calibrating espresso extraction on commercial machine",
  photoCaption: "Workflow practice at DSCA, Indira Road, Farmgate",
  cta: { label: "Book a free class", href: "/contact" },
  points: [
    {
      title: "Employers can read it",
      body: "A cafe owner interviewing ten applicants has no easy way to compare them. An SCA certificate gives a shared reference: you were assessed on espresso, milk and service, in front of a trainer, and on paper.",
    },
    {
      title: "You learn the full workflow, not just the drink",
      body: "Setting up the bar, dialing in the grinder, steaming milk, keeping the station clean and serving the next customer while three tickets wait. DSCA trains on real machines so the first week at work is not the first time you meet one.",
    },
    {
      title: "There is a next step",
      body: "Foundation leads to Intermediate and Professional. Other modules open doors to brewing, roasting and sensory work. A certificate today is the first block of a longer path.",
    },
    {
      title: "You stand out in a growing cafe scene",
      body: "Structured practical assessment separates hands-on baristas from applicants who have only watched demonstrations.",
    },
  ],
} as const;

export const SCA_ABROAD = {
  id: "track-abroad",
  eyebrow: "Track 02 · Overseas",
  titleLead: "Why SCA certification helps you",
  titleAccent: "abroad",
  photo: PHOTO.bar,
  photoAlt: "Commercial espresso station at DSCA Dhaka",
  photoCaption: "Globally recognized practical skills before departure",
  points: [
    {
      title: "One certificate, any country",
      body: "SCA describes its certificate as globally recognized, and it is the same document whether you apply in Melbourne, Toronto or London. You do not need to explain a local school nobody has heard of.",
    },
    {
      title: "Cafe shifts suit student schedules",
      body: "Cafes hire for mornings, evenings and weekends, which sit around lectures. A Dhaka barista trainer told The Business Standard that a good share of his trainees are students who want a barista certificate for part-time work abroad.",
    },
    {
      title: "You start with skills, not a trial by fire",
      body: "Arriving in a new country is hard enough. Walking into your first cafe shift already able to pull a shot and steam milk takes one worry off the list.",
    },
  ],
  honestNoteTitle: "An honest note",
  honestNoteBody:
    "A certificate does not guarantee a job, and it does not give you the right to work. How many hours a student may work depends on your visa and your destination country, so check the official rules before you plan around cafe income.",
} as const;

export const SCA_COURSES = {
  eyebrow: "Programs at DSCA",
  titleLead: "SCA courses",
  titleAccent: "at DSCA",
  lead: "DSCA runs SCA courses from first-time beginner to advanced barista level. Pick by where you are now, then message us and we will confirm the fit.",
  rows: [
    {
      name: "DSCA Barista Starter Pack",
      href: coursePath("starter"),
      bestFor: "Complete beginners who want a full start",
    },
    {
      name: "Barista Intermediate",
      href: coursePath("intermediate"),
      bestFor: "People with a little bar experience",
    },
    {
      name: "Barista Professional",
      href: coursePath("professional"),
      bestFor: "Working baristas aiming for a senior role or work abroad",
    },
    {
      name: "Barista Advance Professional",
      href: coursePath("advance"),
      bestFor: "Experienced baristas building toward a diploma path",
    },
  ],
  notSure: "Not sure which one?",
  cta: { label: "Browse all courses", href: "/courses" },
} as const;

export const SCA_STEPS = {
  eyebrow: "Step by step",
  titleLead: "How it",
  titleAccent: "works",
  steps: [
    {
      num: "01",
      title: "Message us",
      body: "Tell us your goal: a job in Bangladesh, a student place abroad, or both.",
    },
    {
      num: "02",
      title: "Choose your course",
      body: "We match your experience to the right level.",
    },
    {
      num: "03",
      title: "Train hands-on",
      body: "You practice on real equipment with your trainer beside you.",
    },
    {
      num: "04",
      title: "Take the SCA exams",
      body: "A practical test and a written test.",
    },
    {
      num: "05",
      title: "Get your SCA certificate",
      body: "Receive your certificate and ask us about cafe openings we hear about.",
    },
  ],
} as const;

export const SCA_CAREER_PATHS = {
  eyebrow: "Behind the bar",
  titleLead: "DSCA students working in cafes",
  titleAccent: "at home and abroad",
  lead: "DSCA graduates train for café floors across Bangladesh and part-time student shifts overseas.",
  groups: [
    {
      heading: "Working in Bangladesh",
      items: [
        {
          role: "Barista at a specialty cafe",
          place: "Gulshan & Dhaka specialty bars",
          summary:
            "Daily espresso calibration, milk texturing and ticket flow built on commercial machines at DSCA.",
          image: PHOTO.bar,
          alt: "Specialty espresso bar workstation",
        },
        {
          role: "Promoted to head barista",
          place: "Dhanmondi cafés",
          summary:
            "Structured SCA assessment demonstrates readiness to train junior baristas and maintain beverage standards.",
          image: PHOTO.staff,
          alt: "Barista pouring steamed milk under guidance",
        },
        {
          role: "Opened a coffee counter",
          place: "Uttara & neighbourhood counters",
          summary:
            "End-to-end bar workflow training from station hygiene to cup costing and menu setup.",
          image: "/assets/why/counter.jpg",
          alt: "DSCA training counter in Farmgate",
        },
      ],
    },
    {
      heading: "Working abroad while studying",
      items: [
        {
          role: "Master's student & part-time barista",
          place: "Melbourne, Australia",
          summary:
            "Walking into an Australian café trial already confident on grinder dialing and milk texture.",
          image: PHOTO.hall,
          alt: "Barista students practicing espresso extraction",
        },
        {
          role: "Undergraduate & weekend barista",
          place: "Toronto, Canada",
          summary:
            "Morning and weekend cafe shifts that fit alongside university classes and semester schedules.",
          image: PHOTO.lounge,
          alt: "Coffee bar preparation lounge at DSCA",
        },
        {
          role: "Postgraduate & campus cafe barista",
          place: "United Kingdom",
          summary:
            "Short flexible shifts on or near university campuses backed by an internationally recognizable credential.",
          image: PHOTO.int1,
          alt: "Hands-on barista training session",
        },
      ],
    },
  ],
  ctaLead: "Want your story here?",
  ctaLabel: "Message DSCA on WhatsApp",
} as const;

export const SCA_FAQS: readonly (readonly [string, string])[] = [
  [
    "What is SCA certification?",
    "It is a certificate from the Specialty Coffee Association. You earn it by completing an SCA course with an Authorized SCA Trainer and passing a practical and a written exam.",
  ],
  [
    "Do I need barista experience before I join?",
    "No. The Starter Pack is built for people who have never worked behind a bar. If you already have experience, we will place you in a higher level.",
  ],
  [
    "Is an SCA certificate accepted abroad?",
    "SCA describes its certificate as globally recognized, and cafes in many countries know the name. Each employer still decides who to hire, so treat the certificate as strong support for your application, not a promise of a job.",
  ],
  [
    "Can I work as a barista part-time while I study abroad?",
    "Many students do. The hours you are allowed to work depend on your visa and your destination country, so check the official student work rules before you decide.",
  ],
  [
    "Which SCA level should I start with?",
    "Start with the Starter Pack if you are new. If you already make coffee at a cafe, tell us what you do each day and we will suggest Intermediate or Professional.",
  ],
  [
    "What will I learn?",
    "Espresso preparation, milk texturing, workflow at the bar, hygiene and customer service.",
  ],
  [
    "How do I enroll?",
    "Message DSCA on WhatsApp. We will confirm your course, your batch and the next steps.",
  ],
];

export const SCA_PAGE_CTA: PageCtaContent = {
  eyebrow: "WhatsApp Consultation",
  titleBefore: "Match to an SCA",
  titleAccent: "Barista course",
  body: "Tell us your plan — a cafe job in Dhaka next month or a student place abroad next year — and we will answer on WhatsApp.",
  cta: { label: "Message on WhatsApp", href: SCA_WHATSAPP },
} as const;
