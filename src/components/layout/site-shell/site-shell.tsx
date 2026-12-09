/**
 * @fileoverview Root site chrome shell owning header + mobile menu state.
 * @module components/layout/site-shell
 */

"use client";

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { AnnouncementBar } from "@/features/announcement/components/announcement-bar";
import type { PublicAnnouncement } from "@/features/announcement/lib/announcement-public-types";
import { OfferPopup } from "@/features/offer/components/offer-popup";
import type { PublicOffer } from "@/features/offer/lib/offer-public-types";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";

const MagneticButtons = dynamic(
  () =>
    import("@/components/layout/magnetic-buttons").then(
      (m) => m.MagneticButtons,
    ),
  { ssr: false },
);
const MobileMenu = dynamic(
  () =>
    import("@/components/layout/mobile-menu").then((m) => m.MobileMenu),
  { ssr: false },
);

/**
 * Props for {@link SiteShell}.
 */
export interface SiteShellProps {
  /** Page content rendered beneath the fixed header. */
  children: ReactNode;
  /** Optional live announcement strip above the navbar. */
  announcement?: PublicAnnouncement | null;
  /** Optional delayed offer popup. */
  offer?: PublicOffer | null;
}

/**
 * Application chrome wrapper: fixed header, mobile menu, and page children.
 *
 * Owns menu open state, Escape-to-close, route-change close, and body scroll lock.
 *
 * @param props - Children to render inside the shell.
 * @returns Header + mobile menu + main content region.
 */
export function SiteShell({
  children,
  announcement = null,
  offer = null,
}: SiteShellProps) {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname?.startsWith(ADMIN_BASE_PATH));
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setMenuOpen((open) => !open);
  }, []);

  const onPathnameChange = useEffectEvent(() => {
    setMenuOpen(false);
  });

  useEffect(() => {
    onPathnameChange();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    /**
     * Closes the menu when the user presses Escape.
     *
     * @param event - Keyboard event from the document.
     */
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    /**
     * True when the event target is inside the open mobile menu.
     *
     * @param target - Event target node.
     */
    function isInsideMenu(target: EventTarget | null): boolean {
      return target instanceof Element && !!target.closest("#dsca-mobile-menu");
    }

    /**
     * Blocks background scroll without toggling the scrollbar
     * (scrollbar toggle is what was jerking the layout).
     *
     * @param event - Wheel or touch move on the document.
     */
    function preventScroll(event: Event): void {
      if (isInsideMenu(event.target)) {
        return;
      }
      event.preventDefault();
    }

    /**
     * Blocks keyboard scrolling of the page behind the menu.
     *
     * @param event - Keyboard event from the document.
     */
    function preventKeyScroll(event: KeyboardEvent): void {
      if (isInsideMenu(event.target)) {
        return;
      }
      const block = [
        "ArrowUp",
        "ArrowDown",
        "PageUp",
        "PageDown",
        "Home",
        "End",
        " ",
      ];
      if (block.includes(event.key)) {
        event.preventDefault();
      }
    }

    document.documentElement.classList.add("menu-open");
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keydown", preventKeyScroll, { passive: false });
    document.addEventListener("wheel", preventScroll, { passive: false });
    document.addEventListener("touchmove", preventScroll, { passive: false });

    return () => {
      document.documentElement.classList.remove("menu-open");
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keydown", preventKeyScroll);
      document.removeEventListener("wheel", preventScroll);
      document.removeEventListener("touchmove", preventScroll);
    };
  }, [menuOpen]);

  if (isAdminRoute) {
    return <div id="dsca-main">{children}</div>;
  }

  return (
    <>
      <MagneticButtons enabled={!menuOpen} />
      {announcement?.enabled ? (
        <AnnouncementBar announcement={announcement} />
      ) : null}
      <Header
        menuOpen={menuOpen}
        onMenuToggle={toggleMenu}
        onNavigate={closeMenu}
      />
      <MobileMenu open={menuOpen} onNavigate={closeMenu} />
      {offer?.enabled ? <OfferPopup offer={offer} /> : null}
      <div id="dsca-main">{children}</div>
      <Footer />
    </>
  );
}
