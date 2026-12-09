/**
 * @fileoverview Shared app shell for signed-in admin screens.
 * @module components/admin/admin-shell
 */

"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ADMIN_ANNOUNCEMENT_PATH,
  ADMIN_BASE_PATH,
  ADMIN_BLOG_CATEGORIES_PATH,
  ADMIN_BLOG_PATH,
  ADMIN_CERTIFICATES_PATH,
  ADMIN_GALLERY_PATH,
  ADMIN_LEGAL_PATH,
  ADMIN_OFFER_PATH,
  ADMIN_TRAINERS_PATH,
} from "@/libs/admin-paths";
import styles from "@/components/admin/admin-shell.module.css";

type NavIcon =
  | "dashboard"
  | "announcement"
  | "offer"
  | "posts"
  | "trainers"
  | "gallery"
  | "privacy"
  | "terms"
  | "certificates";

const NAV = [
  {
    group: "Overview",
    items: [
      {
        href: ADMIN_BASE_PATH,
        label: "Dashboard",
        match: "exact" as const,
        icon: "dashboard" as const,
      },
      {
        href: ADMIN_ANNOUNCEMENT_PATH,
        label: "Announcement",
        match: "exact" as const,
        icon: "announcement" as const,
      },
      {
        href: ADMIN_OFFER_PATH,
        label: "Offer popup",
        match: "exact" as const,
        icon: "offer" as const,
      },
    ],
  },
  {
    group: "Content",
    items: [
      {
        href: ADMIN_BLOG_PATH,
        label: "Blog posts",
        match: "prefix" as const,
        icon: "posts" as const,
      },
      {
        href: ADMIN_TRAINERS_PATH,
        label: "Trainers",
        match: "prefix" as const,
        icon: "trainers" as const,
      },
      {
        href: ADMIN_GALLERY_PATH,
        label: "Gallery",
        match: "prefix" as const,
        icon: "gallery" as const,
      },
      {
        href: `${ADMIN_LEGAL_PATH}/privacy`,
        label: "Privacy policy",
        match: "exact" as const,
        icon: "privacy" as const,
      },
      {
        href: `${ADMIN_LEGAL_PATH}/terms`,
        label: "Terms",
        match: "exact" as const,
        icon: "terms" as const,
      },
    ],
  },
  {
    group: "Records",
    items: [
      {
        href: ADMIN_CERTIFICATES_PATH,
        label: "Certificates",
        match: "exact" as const,
        icon: "certificates" as const,
      },
    ],
  },
] as const;

function NavGlyph({ name }: { name: NavIcon }) {
  const common = {
    className: styles.navIcon,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      );
    case "announcement":
      return (
        <svg {...common}>
          <path d="M4 9h11l5-3v12l-5-3H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z" />
          <path d="M7 15v3a2 2 0 0 0 2 2h1" />
        </svg>
      );
    case "offer":
      return (
        <svg {...common}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M8 10h8M8 14h5" />
        </svg>
      );
    case "posts":
      return (
        <svg {...common}>
          <path d="M5 4h10l4 4v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" />
          <path d="M15 4v4h4" />
          <path d="M8 13h8M8 17h5" />
        </svg>
      );
    case "trainers":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3" />
          <circle cx="16" cy="9" r="2.5" />
          <path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5S14 16 14.5 19" />
          <path d="M13 19c.3-2 1.7-3.2 3.5-3.2 1.5 0 2.7.8 3.2 2.2" />
        </svg>
      );
    case "gallery":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="8.5" cy="10" r="1.5" />
          <path d="M3 16l5-4 4 3 3-2 6 3" />
        </svg>
      );
    case "privacy":
      return (
        <svg {...common}>
          <path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
        </svg>
      );
    case "terms":
      return (
        <svg {...common}>
          <path d="M8 4h8a2 2 0 0 1 2 2v14l-6-3-6 3V6a2 2 0 0 1 2-2z" />
        </svg>
      );
    case "certificates":
      return (
        <svg {...common}>
          <circle cx="12" cy="9" r="5" />
          <path d="M9.5 13.5 8 21l4-2 4 2-1.5-7.5" />
        </svg>
      );
    default:
      return null;
  }
}

export type AdminCrumb = {
  label: string;
  href?: string;
};

export type AdminShellProps = {
  title: string;
  eyebrow?: string;
  /** When set, replaces the eyebrow with a breadcrumb trail. */
  crumbs?: readonly AdminCrumb[];
  badge?: string;
  actions?: ReactNode;
  children: ReactNode;
};

function isActive(pathname: string, href: string, match: "exact" | "prefix") {
  if (match === "exact") return pathname === href;
  if (href === ADMIN_BLOG_PATH) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Dashboard chrome: dark sidebar + sticky topbar + content canvas.
 */
export function AdminShell({
  title,
  eyebrow = "DSCA admin",
  crumbs,
  badge,
  actions,
  children,
}: AdminShellProps) {
  const pathname = usePathname() || ADMIN_BASE_PATH;
  const router = useRouter();

  async function signOut() {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.push(ADMIN_BASE_PATH);
    router.refresh();
  }

  return (
    <div className={styles.shell} data-theme="light">
      <aside className={styles.sidebar}>
        <Link className={styles.brand} href={ADMIN_BASE_PATH}>
          <span className={styles.brandMark}>DSCA</span>
          <span className={styles.brandPill}>Admin</span>
        </Link>

        <nav className={styles.nav} aria-label="Admin">
          {NAV.map((section) => (
            <div key={section.group} className={styles.navSection}>
              <p className={styles.navGroup}>{section.group}</p>
              {section.items.map((item) => {
                const active =
                  item.href === ADMIN_BLOG_PATH
                    ? pathname === ADMIN_BLOG_PATH ||
                      (pathname.startsWith(`${ADMIN_BLOG_PATH}/`) &&
                        !pathname.startsWith(ADMIN_BLOG_CATEGORIES_PATH))
                    : isActive(pathname, item.href, item.match);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`${styles.navLink} ${
                      active ? styles.navLinkActive : ""
                    }`.trim()}
                    aria-current={active ? "page" : undefined}
                  >
                    <NavGlyph name={item.icon} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={styles.sidebarFoot}>
          <Link
            className={styles.viewSite}
            href="/"
            target="_blank"
            rel="noreferrer"
          >
            View website
          </Link>
          <button
            className={styles.signOut}
            type="button"
            onClick={() => void signOut()}
          >
            Sign out
          </button>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarCopy}>
            {crumbs && crumbs.length > 0 ? (
              <nav className={styles.crumbs} aria-label="Breadcrumb">
                <ol className={styles.crumbList}>
                  {crumbs.map((crumb, index) => {
                    const isLast = index === crumbs.length - 1;
                    return (
                      <li key={`${crumb.label}-${index}`} className={styles.crumbItem}>
                        {crumb.href && !isLast ? (
                          <Link className={styles.crumbLink} href={crumb.href}>
                            {crumb.label}
                          </Link>
                        ) : (
                          <span
                            className={styles.crumbCurrent}
                            aria-current={isLast ? "page" : undefined}
                          >
                            {crumb.label}
                          </span>
                        )}
                        {!isLast ? (
                          <span className={styles.crumbSep} aria-hidden="true">
                            /
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              </nav>
            ) : (
              <p className={styles.eyebrow}>{eyebrow}</p>
            )}
            <h1 className={styles.title}>{title}</h1>
          </div>
          <div className={styles.topbarMeta}>
            {badge ? <span className={styles.badge}>{badge}</span> : null}
            {actions}
          </div>
        </header>
        <div className={styles.content}>
          <div className={styles.contentInner}>{children}</div>
        </div>
      </div>
    </div>
  );
}
