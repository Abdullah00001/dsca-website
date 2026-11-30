/**
 * @fileoverview About campus, facilities, and visit details.
 * @module features/about/lib/campus-content
 */

import { ADDRESS, HOURS, PHONE, PHOTO, TEL } from "@/libs/catalog";

/** Training café band: photos, address, and directions. */
export const ABOUT_CAMPUS_CONTENT = {
  eyebrow: "Facilities and location",
  titleLead: "A training café in",
  titleAccent: "Farmgate, Dhaka",
  lead: "Our campus is set up as a working café, with commercial espresso machines, precision grinders and brewing stations for pour-over, AeroPress and V60. Students rotate through each station, so practice time is spent making drinks, not waiting for a turn.",
  photos: [
    { src: PHOTO.bar, label: "Hands-on practice", alt: "Hands-on barista training in Dhaka on a commercial espresso bar" },
    { src: PHOTO.hall, label: "Student workshops and events", alt: "Students in a DSCA workshop" },
    { src: PHOTO.lounge, label: "Certificate handover", alt: "Certificate handover after barista training in Dhaka" },
  ],
  facts: [
    { label: "Address", text: ADDRESS },
    { label: "Phone / WhatsApp", text: PHONE, href: TEL },
    { label: "Hours", text: HOURS },
  ],
  directions: {
    label: "Get Directions",
    href: "https://maps.google.com/?q=Dhaka+Specialty+Coffee+Academy+Farmgate",
  },
  tour: { label: "Visit Us for a Campus Tour", href: "/contact" },
} as const;
