/**
 * @fileoverview About page copy. Our Story stays the existing three paragraphs.
 * @module features/about/lib/about-content
 */

/** Trust line under the hero. */
export const ABOUT_TRUST = [
  "ISO 9001:2015 Certified",
  "1,000+ Students Trained",
  "Small Batches, Individual Attention",
  "Job Placement Assistance",
] as const;

/** Existing Our Story. Do not replace with the later draft paragraph. */
export const ABOUT_STORY = [
  "Coffee in Bangladesh has grown from a hot drink into a profession. New cafés open across Dhaka every month, and every one of them needs people who can pull a consistent shot, steam milk properly and keep a busy bar moving.",
  "What was missing was training that matched that demand. Too many courses meant a whiteboard, a demonstration and a certificate. Zobayer Hosen founded DSCA to change that. He set out to build an academy where students spend their hours on the machines, get corrected by people who work in coffee every day, and finish with skills a café owner can see in the first week.",
  "Today DSCA trains career-entry baristas, working café staff and aspiring café owners from our Farmgate campus. The goal has not changed: make every graduate useful behind a bar from day one.",
] as const;

export const ABOUT_PRINCIPLES = [
  ["Real equipment", "Commercial espresso machines, precision grinders and the tools you will meet in a working café."],
  ["Real environments", "Practice happens in a purpose-built café setting, with the pace and pressure of a real service."],
  ["Real outcomes", "We teach how to make coffee and why coffee behaves the way it does, so you can adapt to any machine, any bean and any café."],
] as const;

export const ABOUT_WHY = [
  ["Hands-on from the first day", "Every practical session uses commercial espresso machines and precision grinders. Muscle memory comes from repetition, so you start building it in your first class."],
  ["Small batches", "We keep batches small so every student gets instructor time, steady feedback and enough practice hours to improve. You will not get lost in a crowd."],
  ["Trainers who work in coffee", "Your instructors are practising coffee professionals. You learn techniques that are in use on real bars right now."],
  ["Career support after the course", "Our team helps graduates with CV guidance and referrals through our industry network. We stay invested after your last class."],
  ["A certificate that means something", "Every course ends with a DSCA completion certificate, issued by an ISO 9001:2015 certified institute."],
] as const;

export const ABOUT_PROGRAMS = [
  ["Barista Intermediate", "The quickest route from coffee lover to skilled café worker. Espresso preparation, basic milk steaming and bar workflow.", "intermediate"],
  ["Barista Professional", "A full barista skill set. Espresso extraction, milk texturing, latte art basics and front-of-house operations.", "professional"],
  ["DSCA Barista Starter Pack", "The Intermediate and Professional levels in one continuous program, with no gap between them.", "starter"],
  ["Barista Advance Professional", "Our flagship. Advanced espresso, specialty brewing, complex latte art, café management basics and food safety certification, for students aiming at senior or head-barista roles.", "advance"],
  ["Food Safety Management", "A short standalone course for café and kitchen teams.", "food"],
] as const;

export const ABOUT_FAQ = [
  ["Is DSCA an ISO certified barista training institute?", "Yes. DSCA is ISO 9001:2015 certified, which covers how we structure our curriculum, deliver our classes and track student outcomes."],
  ["Do I need experience before joining?", "No. Our Intermediate and Starter Pack courses are built for complete beginners. If you already work in a café, the Professional and Advance Professional courses will take you further."],
  ["Where is DSCA located?", "We are at House 34/A, Indira Road, Farmgate, Dhaka-1215. Students from Dhanmondi, Tejgaon, Mohammadpur and across Dhaka attend our classes."],
  ["Will I get a certificate?", "Yes. Every course ends with a DSCA completion certificate."],
  ["Do you help graduates find work?", "Yes. Our career support team offers CV guidance and referrals within our network of café employers."],
  ["How big are the classes?", "We keep batches small so every student gets individual attention from the instructor."],
  ["How do I enroll?", "Use the enrollment form on our homepage, request a free callback, or visit the academy in Farmgate."],
] as const;

/** Roles shown on the about team, matching the landing copy. */
export const ABOUT_ROLES: Record<string, string> = {
  zobayer: "Founder and CEO",
  mehedy: "Head of Operations",
  abdullah: "Coffee Brewing Specialist",
  motaher: "Head Barista Training Specialist",
};
