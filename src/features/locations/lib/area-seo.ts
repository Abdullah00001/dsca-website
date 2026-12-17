/**
 * @fileoverview SEO title tags and meta descriptions for /locations and /locations/[slug].
 * @module features/locations/lib/area-seo
 */

export type LocationSeo = {
  title: string;
  description: string;
};

export const LOCATIONS_HUB_SEO: LocationSeo = {
  title: "Barista Course in Dhaka by Area | DSCA Farmgate Campus",
  description:
    "Find the barista course near you. DSCA's Farmgate campus serves Dhanmondi, Karwan Bazar, Shahbag, Agargaon and 7 more areas. Routes and fees inside.",
};

export const AREA_SEO: Record<string, LocationSeo> = {
  farmgate: {
    title: "Barista Course in Farmgate, Dhaka | DSCA",
    description:
      "Barista course in Farmgate at DSCA, a short walk from Farmgate Metro Station. Batches of 5 to 6, courses from 3 days (৳4,950). Call to book.",
  },
  "indira-road": {
    title: "Barista Course on Indira Road, Dhaka | DSCA",
    description:
      "Barista course on Indira Road at DSCA, House 34/A, Kazi & Chitra Square. Hands-on espresso and latte art, from 3 days (৳4,950). Call to book.",
  },
  "karwan-bazar": {
    title: "Barista Course Near Karwan Bazar, Dhaka | DSCA",
    description:
      "Barista course one metro stop from Karwan Bazar. DSCA on Indira Road, Farmgate, about 1 km away. From 3 days (৳4,950). Call +880 1810-545545.",
  },
  dhanmondi: {
    title: "Barista Course for Dhanmondi Students | DSCA",
    description:
      "Barista course for Dhanmondi students at DSCA, Farmgate, about 3 to 4 km by road via Panthapath. Courses from 3 days (৳4,950). Call to book.",
  },
  rajabazar: {
    title: "Barista Course in Rajabazar, Dhaka | DSCA",
    description:
      "Barista course about 1 km from Rajabazar. DSCA on Indira Road, Farmgate, with small batches of 5 to 6. From 3 days (৳4,950). Call to book.",
  },
  "green-road": {
    title: "Barista Classes Near Green Road, Dhaka | DSCA",
    description:
      "Barista classes near Green Road at DSCA, Farmgate, about 2 km away by rickshaw or CNG. From 3 days (৳4,950). Call +880 1810-545545.",
  },
  shahbag: {
    title: "Barista Course for Shahbag Students | DSCA",
    description:
      "Barista course two metro stops from Shahbag. DSCA on Indira Road, Farmgate. A 3-day option (৳4,950) suits student schedules. Call to book.",
  },
  "bijoy-sarani": {
    title: "Barista Course Near Bijoy Sarani, Dhaka | DSCA",
    description:
      "Barista course one metro stop from Bijoy Sarani. DSCA on Indira Road, Farmgate, about 1.5 km away. From 3 days (৳4,950). Call to book.",
  },
  agargaon: {
    title: "Barista Course Near Agargaon, Dhaka | DSCA",
    description:
      "Barista course two metro stops from Agargaon. DSCA on Indira Road, Farmgate, about 2.5 km away. From 3 days (৳4,950). Call to book.",
  },
  hatirjheel: {
    title: "Barista Course Near Hatirjheel, Dhaka | DSCA",
    description:
      "Barista course near Hatirjheel at DSCA, Farmgate, about 2 to 3 km from the lake. Courses from 3 days (৳4,950). Call +880 1810-545545.",
  },
  tejgaon: {
    title: "Barista Course in Tejgaon, Dhaka | DSCA",
    description:
      "Barista course in Tejgaon at DSCA, Farmgate, about 1.5 to 2.5 km from Tejgaon Industrial Area. From 3 days (৳4,950). Call to book.",
  },
  "elephant-road": {
    title: "Barista Course for Elephant Road Students | DSCA",
    description:
      "Barista course for Elephant Road at DSCA, Farmgate, about 2.5 km away. Batches of 5 to 6, courses from 3 days (৳4,950). Call to book.",
  },
  mirpur: {
    title: "Barista Course for Mirpur Students, Dhaka | DSCA",
    description:
      "Barista course for Mirpur students at DSCA, Farmgate, 5 stops on MRT Line 6 from Mirpur-10. Courses from 3 days (৳4,950). Call to book.",
  },
  uttara: {
    title: "Barista Course for Uttara Students, Dhaka | DSCA",
    description:
      "Barista course for Uttara students at DSCA, Farmgate on MRT Line 6. Batches of 5 to 6, courses from 3 days (৳4,950). Call to book.",
  },
};

