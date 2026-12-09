/**
 * @fileoverview Password gate for the unlisted admin console.
 * @module features/legal/components/admin-login
 */

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ADMIN_LEGAL_PATH } from "@/libs/admin-paths";
import styles from "@/features/legal/components/admin.module.css";

/**
 * Asks for the admin password and stores the session cookie.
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
    <section className={styles.loginPage}>
      <div className={styles.loginFrame}>
        <p className={styles.kicker}>DSCA admin console</p>
        <h1 className={styles.title}>Sign in</h1>
        <p className={styles.lead}>
          Restricted management area for certificates, blog, and legal pages.
        </p>
        <form className={styles.loginCard} onSubmit={onSubmit}>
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
              {pending ? "Signing in…" : "Sign in"}
            </button>
          </div>
          <p
            className={styles.status}
            data-tone={error ? "error" : undefined}
            role="status"
          >
            {error}
          </p>
        </form>
      </div>
    </section>
  );
}
