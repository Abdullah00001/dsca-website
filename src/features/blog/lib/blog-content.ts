/**
 * @fileoverview Copy deck, topics, articles, and schema helpers for `/blog`.
 * @module features/blog/lib/blog-content
 */

import { PHOTO, POSTS, postPath, type CatalogPost } from "@/libs/catalog";
import type { PageCtaContent } from "@/libs/page-cta";

export const BLOG_SEO = {
  title: "Coffee Knowledge Hub: Guides & Barista Tips | DSCA",
  description:
    "Brewing guides, espresso basics, latte art tips and barista career advice from the trainers at Dhaka Specialty Coffee Academy.",
} as const;

export const BLOG_HERO = {
  eyebrow: "Coffee Knowledge",
  titleBefore: "The DSCA Coffee",
  titleAccent: "Knowledge Hub",
  subhead:
    "Practical guides on brewing, espresso, latte art and barista careers, written by the trainers and specialists at DSCA.",
  searchPlaceholder: 'Search guides, e.g. "espresso" or "latte art"',
  primaryCta: {
    label: "Explore Barista Courses",
    href: "/courses",
  },
  photo: PHOTO.lounge,
  photoAlt: "DSCA barista trainers preparing espresso in the Farmgate coffee lab",
} as const;

export type BlogTopicId =
  | "all"
  | "brewing-methods"
  | "espresso-basics"
  | "latte-art-and-milk"
  | "coffee-beans-and-origins"
  | "barista-careers"
  | "cafe-operations"
  | "equipment"
  | "dhaka-coffee-guide";

export interface BlogTopic {
  id: Exclude<BlogTopicId, "all">;
  label: string;
  description: string;
  badgeTone: "gold" | "mint" | "peach" | "lilac";
}

export const BLOG_TOPICS: readonly BlogTopic[] = [
  {
    id: "brewing-methods",
    label: "Brewing Methods",
    description: "Pour-over, French press, AeroPress and moka pot, step by step.",
    badgeTone: "lilac",
  },
  {
    id: "espresso-basics",
    label: "Espresso Basics",
    description: "Dose, grind, extraction and how to fix a bad shot.",
    badgeTone: "gold",
  },
  {
    id: "latte-art-and-milk",
    label: "Latte Art and Milk",
    description: "Steaming, texture and the first pours.",
    badgeTone: "peach",
  },
  {
    id: "coffee-beans-and-origins",
    label: "Coffee Beans and Origins",
    description: "Arabica, robusta, roast levels and how to choose.",
    badgeTone: "mint",
  },
  {
    id: "barista-careers",
    label: "Barista Careers",
    description: "Jobs, skills and certificates in Bangladesh and abroad.",
    badgeTone: "gold",
  },
  {
    id: "cafe-operations",
    label: "Cafe Operations",
    description: "Running a bar, costs and service basics.",
    badgeTone: "mint",
  },
  {
    id: "equipment",
    label: "Equipment",
    description: "Grinders, machines and tools worth buying.",
    badgeTone: "peach",
  },
  {
    id: "dhaka-coffee-guide",
    label: "Dhaka Coffee Guide",
    description: "Cafes, roasters and local coffee culture.",
    badgeTone: "lilac",
  },
];

export type BlogLanguage = "en" | "bn";
export type BlogLanguageFilter = "all" | BlogLanguage;

export interface BlogArticle {
  /** URL slug under `/blog/{slug}`. */
  slug: string;
  /** Optional mapping back to `POSTS` catalog id (`choose`, `course`, `growth`, `career`, etc.). */
  catalogId?: string;
  topicId: Exclude<BlogTopicId, "all">;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  isoDate: string;
  readTime: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  /** Available editions. Cards with `["en", "bn"]` appear under English, Bengali, and All. */
  languages: readonly BlogLanguage[];
  bnTitle?: string;
  bnCategory?: string;
  bnExcerpt?: string;
  bnReadTime?: string;
  keywords: readonly string[];
  sections?: readonly {
    heading: string;
    paragraphs: readonly string[];
  }[];
}

export const FEATURED_ARTICLE: BlogArticle = {
  slug: "barista-career-guide-bangladesh-cafes-hotels-and-freelancing",
  catalogId: "career",
  topicId: "barista-careers",
  category: "Barista Careers",
  title: "Barista Career Guide Bangladesh: Cafes, Hotels and Freelancing",
  excerpt:
    "Where a trained barista career in Bangladesh can take you across specialty cafes, five-star hotels and freelance events, plus the machine and service skills employers look for.",
  date: "September 8, 2026",
  isoDate: "2026-09-08",
  readTime: "6 min",
  image: PHOTO.bar,
  imageAlt: "Students pulling commercial espresso shots at DSCA Farmgate bar",
  featured: true,
  languages: ["en", "bn"],
  bnTitle: "বাংলাদেশে বারিস্তা ক্যারিয়ার গাইড: ক্যাফে, হোটেল ও ফ্রিল্যান্সিং",
  bnCategory: "বারিস্তা ক্যারিয়ার",
  bnExcerpt:
    "স্পেশালিটি ক্যাফে, হোটেল এবং ইভেন্ট বারিস্তা হিসেবে কাজের সুযোগ ও নিয়োগদাতারা যে দক্ষতাগুলো খোঁজেন তার সম্পূর্ণ গাইড।",
  bnReadTime: "৬ মিনিট",
  keywords: [
    "barista career Bangladesh",
    "cafes",
    "hotels",
    "freelancing",
    "barista jobs Dhaka",
    "espresso",
  ],
};

export const BLOG_ARTICLES: readonly BlogArticle[] = [
  {
    slug: "sca-certification-vs-dsca-certification",
    topicId: "barista-careers",
    category: "Barista Careers",
    title: "SCA Certification vs DSCA Certification: What Is the Difference?",
    excerpt:
      "Compare global SCA Coffee Skills modules with DSCA's ISO 9001:2015 certified training programs, fees, exam formats and career value in Dhaka and abroad.",
    date: "July 22, 2026",
    isoDate: "2026-07-22",
    readTime: "5 min",
    image: PHOTO.cert,
    imageAlt: "DSCA verified ISO 9001:2015 certificate and training credentials",
    languages: ["en", "bn"],
    bnTitle: "SCA সার্টিফিকেশন বনাম DSCA সার্টিফিকেশন: মূল পার্থক্য কী?",
    bnCategory: "বারিস্তা ক্যারিয়ার",
    bnExcerpt:
      "আন্তর্জাতিক SCA মডিউল ও DSCA-এর ISO 9001:2015 সার্টিফাইড ট্রেনিং প্রোগ্রামের ফি, পরীক্ষা ও ক্যারিয়ার সুবিধার তুলনা।",
    bnReadTime: "৫ মিনিট",
    keywords: [
      "sca certification",
      "dsca certification",
      "barista certificate Bangladesh",
      "iso 9001:2015",
      "study abroad barista",
    ],
    sections: [
      {
        heading: "What each certificate represents",
        paragraphs: [
          "DSCA certification is issued directly by Dhaka Specialty Coffee Academy after in-person practical and theory assessment under our ISO 9001:2015 quality management system. Every graduate certificate carries a unique verification ID on our public verification portal.",
          "Specialty Coffee Association (SCA) certification comes from the global Coffee Skills Program, assessed by Authorized SCA Trainers (ASTs) across Foundation, Intermediate, and Professional tiers.",
        ],
      },
      {
        heading: "Choosing the right credential for your goal",
        paragraphs: [
          "If you want to enter Dhaka's cafe and hospitality market quickly with maximum hands-on bar time, DSCA's Barista Professional (10 days) or Starter Pack (15 days) gives employers direct confidence.",
          "If you are relocating abroad or planning a specialty roastery career where international recognition helps, stacking SCA assessments alongside practical machine hours prepares you for both local and overseas bars.",
        ],
      },
    ],
  },
  {
    slug: "how-to-choose-coffee-without-knowing-much",
    catalogId: "choose",
    topicId: "coffee-beans-and-origins",
    category: "Coffee Beans and Origins",
    title: "How to Choose Coffee Without Knowing Much: A Simple Beginner's Guide",
    excerpt:
      "Understand light, medium and dark roasts alongside flavour notes and brewing methods so you can pick whole beans you will genuinely enjoy.",
    date: "August 20, 2026",
    isoDate: "2026-08-20",
    readTime: "6 min",
    image: PHOTO.int1,
    imageAlt: "Roasted coffee beans and brewing equipment in the DSCA classroom",
    languages: ["en", "bn"],
    bnTitle: "কফি না জেনেও সঠিক কফি বিন বাছাই করার সহজ গাইড",
    bnCategory: "কফি বিন ও অরিজিন",
    bnExcerpt:
      "লাইট, মিডিয়াম ও ডার্ক রোস্ট এবং ব্রিউ মেথডের সহজ পার্থক্য বুঝে নিজের পছন্দের কফি বেছে নেওয়ার উপায়।",
    bnReadTime: "৬ মিনিট",
    keywords: [
      "choose coffee",
      "coffee beans",
      "roast levels",
      "beginner guide",
      "arabica",
    ],
  },
  {
    slug: "best-coffee-shops-in-dhaka",
    topicId: "dhaka-coffee-guide",
    category: "Dhaka Coffee Guide",
    title: "Best Coffee Shops in Dhaka: A Coffee Lover's Guide",
    excerpt:
      "Where to explore specialty pour-overs, single-origin espresso and independent roasters across Farmgate, Dhanmondi, Banani and Gulshan.",
    date: "August 17, 2026",
    isoDate: "2026-08-17",
    readTime: "6 min",
    image: PHOTO.lounge,
    imageAlt: "Specialty coffee lounge and seating setup at DSCA in Farmgate, Dhaka",
    languages: ["en"],
    keywords: [
      "best coffee shops Dhaka",
      "specialty coffee Dhaka",
      "cafes in Dhaka",
      "roasters Bangladesh",
    ],
    sections: [
      {
        heading: "What makes a specialty cafe stand out in Dhaka",
        paragraphs: [
          "Dhaka's cafe scene has grown rapidly over the past decade, moving beyond instant blends toward freshly roasted espresso, V60 pour-overs, and cold-brew bars.",
          "When visiting a coffee shop for quality rather than only ambiance, look for freshly dialed-in grinders, listed roast dates on retail bags, and balanced milk texture rather than stiff dry foam.",
        ],
      },
      {
        heading: "Tasting notes across neighbourhoods",
        paragraphs: [
          "Areas from Dhanmondi and Farmgate to Banani, Gulshan, and Uttara each support neighborhood espresso bars, student-friendly study cafes, and specialty micro-roasters.",
          "Ask the barista what origin is resting in the single-dose hopper—many trained DSCA alumni work behind Dhaka's busiest commercial bars and love sharing brew recommendations.",
        ],
      },
    ],
  },
  {
    slug: "who-should-choose-barista-course-in-dhaka",
    catalogId: "course",
    topicId: "barista-careers",
    category: "Barista Careers",
    title: "Who Is the Barista Course in Dhaka For?",
    excerpt:
      "Whether you are a student planning to work abroad, a future cafe owner or a career switcher, see which 3-day to 22-day batch matches your goal.",
    date: "July 21, 2026",
    isoDate: "2026-07-21",
    readTime: "6 min",
    image: PHOTO.staff,
    imageAlt: "DSCA barista instructors mentoring students on an espresso machine",
    languages: ["en", "bn"],
    bnTitle: "ঢাকায় বারিস্তা কোর্স কাদের জন্য এবং কোন কোর্সটি বেছে নেবেন?",
    bnCategory: "বারিস্তা ক্যারিয়ার",
    bnExcerpt:
      "বিদেশে পড়াশোনার পাশাপাশি পার্ট-টাইম কাজ, ক্যাফে ব্যবসা বা প্রফেশনাল ক্যারিয়ারের জন্য ৩ থেকে ২২ দিনের সঠিক ব্যাচ বেছে নিন।",
    bnReadTime: "৬ মিনিট",
    keywords: [
      "barista course Dhaka",
      "who should learn barista",
      "cafe owner",
      "student part time job",
    ],
  },
  {
    slug: "different-types-of-coffee-beans",
    topicId: "coffee-beans-and-origins",
    category: "Coffee Beans and Origins",
    title: "Do You Know the Different Types of Coffee Beans?",
    excerpt:
      "Learn how Arabica, Robusta, Liberica and Excelsa differ in flavour, crema, caffeine level and ideal drink pairings behind the bar.",
    date: "November 1, 2025",
    isoDate: "2025-11-01",
    readTime: "5 min",
    image: PHOTO.hall,
    imageAlt: "Coffee training hall and cupping bar at DSCA Farmgate",
    languages: ["en", "bn"],
    bnTitle: "কফি বিনের প্রকারভেদ: অ্যারাবিকা, রোবাস্তা ও অন্যান্য বিন পরিচিতি",
    bnCategory: "কফি বিন ও অরিজিন",
    bnExcerpt:
      "অ্যারাবিকা, রোবাস্তা ও লিবারিকা বিনের স্বাদ, ক্যাফেইন মাত্রা ও এস্প্রেসো ক্রেমার পার্থক্য সহজ ভাষায় জানুন।",
    bnReadTime: "৫ মিনিট",
    keywords: [
      "types of coffee beans",
      "arabica vs robusta",
      "liberica",
      "coffee origins",
    ],
    sections: [
      {
        heading: "Arabica vs. Robusta at a glance",
        paragraphs: [
          "Arabica makes up the majority of global specialty coffee production. Grown at higher elevations, it typically offers sweeter acidity, floral or chocolatey complexity, and balanced body.",
          "Robusta carries higher caffeine, earthier bitterness, and thicker natural crema, which is why small percentages often appear in traditional Italian espresso blends and bold iced milk drinks.",
        ],
      },
      {
        heading: "Lesser-known species: Liberica and Excelsa",
        paragraphs: [
          "Although rare in mainstream cafes, Liberica and Excelsa (classified under the Liberica family) add woody, smoky, or tart fruit notes to regional Southeast Asian roasts.",
          "Knowing how origin, elevation, washed vs. natural processing, and bean species interact lets you adjust grind size and brew ratios with purpose rather than guesswork.",
        ],
      },
    ],
  },
  {
    slug: "espresso",
    catalogId: "espresso",
    topicId: "espresso-basics",
    category: "Espresso Basics",
    title: "Espresso vs. Pour-Over: What Is the Real Difference?",
    excerpt:
      "Compare 9 bars of espresso pressure against gravity percolation, grind fineness, brew ratios and tasting clarity side by side.",
    date: "October 14, 2026",
    isoDate: "2026-10-14",
    readTime: "7 min",
    image: PHOTO.staff2,
    imageAlt: "Commercial espresso portafilter and calibration session at DSCA",
    languages: ["en"],
    keywords: [
      "espresso basics",
      "pour over",
      "extraction",
      "grind",
      "how to make espresso",
    ],
  },
  {
    slug: "milk",
    catalogId: "milk",
    topicId: "latte-art-and-milk",
    category: "Latte Art and Milk",
    title: "5 Mistakes Beginners Make When Steaming Milk",
    excerpt:
      "Spot why milk scalds, turns stiff with big bubbles or splits on the pour, and fix wand angle, aeration time and pitcher swirl.",
    date: "October 8, 2026",
    isoDate: "2026-10-08",
    readTime: "6 min",
    image: PHOTO.bar,
    imageAlt: "Microfoam milk texturing practice for latte art at DSCA",
    languages: ["en", "bn"],
    bnTitle: "দুধ স্টিম করার সময় নতুন বারিস্তাদের ৫টি সাধারণ ভুল ও সমাধান",
    bnCategory: "ল্যাটে আর্ট ও মিল্ক",
    bnExcerpt:
      "মাইক্রোফোম টেক্সচার নষ্ট হওয়া, বড় বুদবুদ ও অতিরিক্ত গরম দুধ এড়িয়ে পারফেক্ট ল্যাটে আর্ট পোর করার কৌশল।",
    bnReadTime: "৬ মিনিট",
    keywords: [
      "latte art for beginners",
      "milk steaming",
      "microfoam",
      "latte art and milk",
    ],
  },
  {
    slug: "why-coffee-shops-are-growing-fast-in-bangladesh",
    catalogId: "growth",
    topicId: "cafe-operations",
    category: "Cafe Operations",
    title: "Why Coffee Shops Are Growing Fast in Bangladesh",
    excerpt:
      "What drives Dhaka's expanding cafe culture, rising customer expectations for quality drinks and daily bar operations for aspiring cafe owners.",
    date: "September 25, 2026",
    isoDate: "2026-09-25",
    readTime: "5 min",
    image: PHOTO.hall,
    imageAlt: "Cafe layout and espresso counter operations at DSCA",
    languages: ["en", "bn"],
    bnTitle: "বাংলাদেশে কফি শপ দ্রুত বাড়ছে কেন এবং ক্যাফে পরিচালনার মূল বিষয়",
    bnCategory: "ক্যাফে অপারেশনস",
    bnExcerpt:
      "ঢাকার ক্রমবর্ধমান ক্যাফে মার্কেট, দক্ষ বারিস্তার চাহিদা এবং সফল কফি বার পরিচালনার বাস্তব দিকগুলো।",
    bnReadTime: "৫ মিনিট",
    keywords: [
      "cafe operations",
      "coffee shops Bangladesh",
      "running a cafe",
      "barista tips",
    ],
  },
  {
    slug: "v60-pour-over-vs-french-press",
    topicId: "brewing-methods",
    category: "Brewing Methods",
    title: "V60 Pour-Over vs. French Press: Which Brew Suits Your Taste?",
    excerpt:
      "Follow clean brew ratios, water temperatures and pour timings for V60 paper filtration, French press immersion and AeroPress.",
    date: "September 12, 2026",
    isoDate: "2026-09-12",
    readTime: "6 min",
    image: PHOTO.int1,
    imageAlt: "Manual pour-over and immersion brewing gear on the DSCA tasting table",
    languages: ["en"],
    keywords: [
      "brewing methods",
      "pour over",
      "v60",
      "french press",
      "aeropress",
      "moka pot",
    ],
    sections: [
      {
        heading: "Clarity vs. body in every cup",
        paragraphs: [
          "A Hario V60 paper filter catches oils and fine sediment, highlighting delicate citrus, berry, or floral notes in light-to-medium roasts.",
          "French press metal mesh lets natural oils and micro-fines pass into the mug, creating a heavier, silky mouthfeel ideal for chocolaty or nutty medium roasts.",
        ],
      },
      {
        heading: "Starter ratios you can repeat every morning",
        paragraphs: [
          "Begin with a classic 1:16 coffee-to-water ratio (15 g coffee to 240 ml hot water at 92-94°C). For V60, aim for a 2:30 to 3:00 minute total drawdown; for French press, steep 4 minutes before plunging gently.",
          "If your cup tastes sour or weak, grind slightly finer. If it turns dry or harsh, coarsen your grind by two clicks.",
        ],
      },
    ],
  },
  {
    slug: "first-espresso-machine-and-grinder-guide",
    topicId: "equipment",
    category: "Equipment",
    title: "Choosing Your First Espresso Machine and Grinder Setup",
    excerpt:
      "Why burr grinder consistency matters more than boiler specs, and what tools to prioritize for home practice or a small cafe startup.",
    date: "September 2, 2026",
    isoDate: "2026-09-02",
    readTime: "7 min",
    image: PHOTO.staff2,
    imageAlt: "Commercial espresso grinder and two-group machine at DSCA lab",
    languages: ["en"],
    keywords: [
      "equipment",
      "grinders",
      "espresso machine",
      "tools",
      "barista setup",
    ],
    sections: [
      {
        heading: "Invest in the grinder before the machine",
        paragraphs: [
          "Even the most expensive commercial boiler cannot save uneven coffee grounds. Stepless or fine-stepped conical or flat burr grinders give you tight control over shot time and sweetness.",
          "Pair your grinder with a digital 0.1 g scale and a flat 58 mm tamper so every dose and tamp pressure stays repeatable.",
        ],
      },
      {
        heading: "Home bar vs. commercial cafe requirements",
        paragraphs: [
          "For home practice, a reliable single-boiler or heat-exchanger machine with a standard 58 mm portafilter lets you mirror commercial cafe technique at lower cost.",
          "Before buying equipment for a new cafe in Dhaka, spend an hour testing commercial grinders and group heads in person at DSCA's Farmgate training bar.",
        ],
      },
    ],
  },
];

export const ALL_PILLAR_ARTICLES: readonly BlogArticle[] = [
  FEATURED_ARTICLE,
  ...BLOG_ARTICLES,
];

export const BLOG_PAGE_CTA: PageCtaContent = {
  eyebrow: "Start Behind the Machine",
  titleBefore: "Explore DSCA",
  titleAccent: "Barista Courses",
  body: "Turn coffee theory into muscle memory in batches of 5 to 6 students on Indira Road, Farmgate. From 3-day foundations to 22-day advance career training.",
  cta: {
    label: "Explore Barista Courses",
    href: "/courses",
  },
  secondary: {
    label: "Book a Campus Visit",
    href: "/contact",
  },
};

/**
 * Resolves a `/blog/[slug]` param against the pillar articles and legacy `POSTS` catalog.
 */
export function resolveBlogArticle(
  slug: string,
  catalogPost?: CatalogPost,
): BlogArticle | undefined {
  const cleanSlug = decodeURIComponent(slug);
  const direct = ALL_PILLAR_ARTICLES.find(
    (item) => item.slug === cleanSlug || item.catalogId === cleanSlug,
  );
  if (direct) return direct;

  if (catalogPost) {
    return {
      slug: postPath(catalogPost.id).replace(/^\/blog\//, ""),
      catalogId: catalogPost.id,
      topicId: "espresso-basics",
      category: catalogPost.c,
      title: catalogPost.n,
      excerpt: catalogPost.s,
      date: "October 2026",
      isoDate: "2026-10-01",
      readTime: catalogPost.m,
      image: PHOTO.lounge,
      imageAlt: catalogPost.n,
      languages: ["en"],
      keywords: [catalogPost.c, catalogPost.n],
    };
  }

  return undefined;
}

/**
 * Unique list of all canonical article slugs for static route generation & sitemap.
 */
export function listAllBlogSlugs(): string[] {
  const set = new Set<string>();
  for (const post of POSTS) {
    set.add(postPath(post.id).replace(/^\/blog\//, ""));
  }
  for (const article of ALL_PILLAR_ARTICLES) {
    set.add(article.slug);
  }
  return Array.from(set);
}

