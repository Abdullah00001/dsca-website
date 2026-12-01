/**
 * @fileoverview Ways to reach DSCA.
 * @module features/contact/lib/channels-content
 */

import { WHATSAPP } from "@/libs/catalog";
import { MAP_CONTENT } from "@/features/home/lib/map-content";

/** Four contact paths. Copy is the landing brief. */
export const CONTACT_CHANNELS_CONTENT = {
  title: "How to Contact DSCA?",
  items: [
    {
      title: "WhatsApp",
      body: "Fastest for course and fee questions. Send a message and we reply with the next batch date.",
      href: WHATSAPP,
    },
    {
      title: "Phone",
      body: "Call the hotline on (+880) 181054-5545, Saturday to Friday, 9:00 am to 9:00 pm.",
      href: "tel:+8801810545545",
    },
    {
      title: "Visit",
      body: "House 34/A, Indira Road, Farmgate, Dhaka-1215. Come see the training lab before you decide.",
      href: MAP_CONTENT.directionsHref,
    },
    {
      title: "Email",
      body: "info@dsca.com.bd. Best for questions about certificates, group bookings and company training.",
      href: "mailto:info@dsca.com.bd",
    },
  ],
} as const;
