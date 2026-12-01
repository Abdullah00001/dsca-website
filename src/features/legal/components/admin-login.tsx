/**
 * @fileoverview Password form for the unlisted admin.
 * @module features/legal/components/admin-login
 */

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ADMIN_LEGAL_PATH } from "@/libs/admin-paths";
import layout from "@/styles/layout.module.css";
import styles from "@/features/legal/components/admin.module.css";

/**
 * Asks for the admin password and stores the session cookie.
 *
 * @returns Login screen.
 */
export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        setError("That password did not match.");
        return;
      }
      router.push(ADMIN_LEGAL_PATH);
      router.refresh();
    } catch {
      setError("Could not sign in. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={styles.page}>
      <div className={`${layout.g} ${styles.frame}`}>
        <p className={styles.kicker}>DSCA admin</p>
        <h1 className={styles.title}>Sign in</h1>
        <form className={styles.card} onSubmit={onSubmit}>
          <label className={styles.field}>
            Password
            <input
              className={styles.control}
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <div className={styles.actions}>
            <button className={styles.button} type="submit" disabled={pending}>
              {pending ? "Signing in" : "Sign in"}
            </button>
          </div>
          <p className={styles.status} data-tone={error ? "error" : undefined} role="status">
            {error}
          </p>
        </form>
      </div>
    </section>
  );
}
