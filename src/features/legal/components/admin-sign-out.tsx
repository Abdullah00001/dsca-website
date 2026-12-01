/**
 * @fileoverview Signs out of the unlisted admin.
 * @module features/legal/components/admin-sign-out
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import styles from "@/features/legal/components/admin.module.css";

/**
 * Clears the admin cookie and returns to the password form.
 *
 * @returns Sign-out button.
 */
export function AdminSignOut() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    try {
      await fetch("/api/admin/session", { method: "DELETE" });
      router.push(ADMIN_BASE_PATH);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button className={styles.quiet} type="button" onClick={signOut} disabled={pending}>
      Sign out
    </button>
  );
}
