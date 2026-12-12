/**
 * @fileoverview Home enrolment form — reference `#enrol` after the blog.
 * @module features/home/components/enrol-section
 */

"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Script from "next/script";
import gsap from "gsap";
import {
  ENROL_CONTENT,
  ENROL_COURSE_OPTIONS,
} from "@/features/home/lib/enrol-content";
import layout from "@/styles/layout.module.css";
import buttonStyles from "@/components/ui/button/button.module.css";
import {
  Field,
  Input,
  Textarea,
  inputControlClass,
} from "@/components/ui/input";
import styles from "@/features/home/components/enrol-section.module.css";
import { TURNSTILE_SITE_KEY } from "@/libs/turnstile";

type CourseOption = (typeof ENROL_COURSE_OPTIONS)[number];

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
          size?: "normal" | "compact" | "flexible";
          appearance?: "always" | "execute" | "interaction-only";
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

type Status = "idle" | "submitting" | "error";

type FieldErrors = {
  name?: string;
  email?: string;
  phone?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Required-field messages shown under the controls.
 *
 * @param data - Submitted form data.
 * @returns Errors keyed by field name.
 */
function fieldErrorsFrom(data: FormData): FieldErrors {
  const errors: FieldErrors = {};
  const name = String(data.get("name") ?? "").trim();
  const phone = String(data.get("phone") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();

  if (name.length < 2) {
    errors.name = ENROL_CONTENT.requiredName;
  }
  if (phone.length < 6) {
    errors.phone = ENROL_CONTENT.requiredPhone;
  }
  if (!email) {
    errors.email = ENROL_CONTENT.requiredEmail;
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = ENROL_CONTENT.invalidEmail;
  }

  return errors;
}

type EnrolFormProps = {
  /** Home keeps its title and lead. Contact passes its own heading. */
  heading?: boolean;
  /** Short heading for the contact form. The home lead stays off. */
  title?: ReactNode;
  /** POST path. Home stays on the enrol API. Contact uses the enquiry API. */
  endpoint?: string;
};

/**
 * Home enrolment card — same fields, captcha, and submit on the contact page.
 *
 * @param props - `heading` shows the home title and lead. `title` is the contact heading.
 * @returns Enrolment form card.
 */
export function EnrolForm({
  heading = true,
  title,
  endpoint = "/api/enrol",
}: EnrolFormProps) {
  const captchaRef = useRef<HTMLDivElement>(null);
  const courseWrapRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const captchaMountId = useId();
  const listboxId = useId();
  const successTitleId = useId();
  const nameErrorId = useId();
  const emailErrorId = useId();
  const phoneErrorId = useId();

  const [token, setToken] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [successOpen, setSuccessOpen] = useState(false);
  const [courseOpen, setCourseOpen] = useState(false);
  const [course, setCourse] = useState<CourseOption>(ENROL_COURSE_OPTIONS[0]!);
  const [turnstileReady, setTurnstileReady] = useState(false);

  useEffect(() => {
    if (!courseOpen) {
      return;
    }

    const onPointer = (event: MouseEvent) => {
      const wrap = courseWrapRef.current;
      if (wrap && !wrap.contains(event.target as Node)) {
        setCourseOpen(false);
      }
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setCourseOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [courseOpen]);

  useEffect(() => {
    if (!successOpen) {
      return;
    }

    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setSuccessOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [successOpen]);

  /**
   * Mounts the Turnstile widget once the Cloudflare script is ready.
   */
  const mountTurnstile = (): void => {
    const host = captchaRef.current;
    if (!host || !window.turnstile || widgetIdRef.current) {
      return;
    }

    widgetIdRef.current = window.turnstile.render(host, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: "light",
      size: "normal",
      appearance: "always",
      callback: (value) => {
        setToken(value);
        setError("");
      },
      "expired-callback": () => setToken(""),
      "error-callback": () => {
        setToken("");
        setError("Captcha failed to load. Refresh and try again.");
      },
    });
  };

  useEffect(() => {
    const form = formRef.current;
    if (!form || turnstileReady) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setTurnstileReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "500px 0px", threshold: 0.01 },
    );
    observer.observe(form);

    return () => observer.disconnect();
  }, [turnstileReady]);

  useEffect(() => {
    if (!turnstileReady) {
      return;
    }
    mountTurnstile();
    const timer = window.setInterval(() => {
      if (widgetIdRef.current) {
        window.clearInterval(timer);
        return;
      }
      if (window.turnstile) {
        mountTurnstile();
        if (widgetIdRef.current) {
          window.clearInterval(timer);
        }
      }
    }, 250);

    return () => {
      window.clearInterval(timer);
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [turnstileReady]);

  /**
   * Posts the enrolment payload after Turnstile has a fresh token.
   *
   * @param event - Form submit event.
   */
  const onSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (status === "submitting") {
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    const nextFieldErrors = fieldErrorsFrom(data);
    const missingCaptcha = !token;

    setFieldErrors(nextFieldErrors);
    setError(missingCaptcha ? "Please complete the captcha." : "");

    if (Object.keys(nextFieldErrors).length > 0 || missingCaptcha) {
      setStatus("error");
      const firstInvalid = nextFieldErrors.name
        ? "name"
        : nextFieldErrors.email
          ? "email"
          : nextFieldErrors.phone
            ? "phone"
            : null;
      const control = firstInvalid
        ? form.elements.namedItem(firstInvalid)
        : null;
      if (control instanceof HTMLInputElement) {
        control.focus();
      }
      return;
    }

    setStatus("submitting");

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          phone: String(data.get("phone") ?? ""),
          course: String(data.get("course") ?? ""),
          note: String(data.get("note") ?? ""),
          turnstileToken: token,
        }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error ?? "Something went wrong.");
      }

      form.reset();
      setCourse(ENROL_COURSE_OPTIONS[0]!);
      setFieldErrors({});
      setError("");
      setToken("");
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
      setStatus("idle");
      setSuccessOpen(true);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setToken("");
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
    }
  };

  return (
    <div className={styles.card} data-enrol="card">
      {turnstileReady ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={mountTurnstile}
        />
      ) : null}
      <form
        ref={formRef}
        className={styles.form}
        onFocusCapture={() => setTurnstileReady(true)}
        onPointerDownCapture={() => setTurnstileReady(true)}
        onSubmit={onSubmit}
        noValidate
      >
              {heading ? (
                <>
                  <h2 id="enrol-heading" className={styles.title}>
                    <span className={styles.line}>{ENROL_CONTENT.titleLine1}</span>
                    <span className={styles.line}>{ENROL_CONTENT.titleLine2}</span>
                    <span className={styles.line}>
                      {ENROL_CONTENT.titleDash}{" "}
                      <em className={styles.accent}>{ENROL_CONTENT.titleAccent}</em>
                    </span>
                  </h2>
                  <p className={styles.lead}>{ENROL_CONTENT.lead}</p>
                </>
              ) : title ? (
                <h2 className={styles.title}>{title}</h2>
              ) : null}

              <Field
                label={ENROL_CONTENT.fields.name.label}
                htmlFor={ENROL_CONTENT.fields.name.id}
                error={fieldErrors.name}
                errorId={nameErrorId}
              >
                <Input
                  id={ENROL_CONTENT.fields.name.id}
                  name="name"
                  required
                  autoComplete="name"
                  disabled={status === "submitting"}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? nameErrorId : undefined}
                  className={fieldErrors.name ? styles.invalid : undefined}
                  onChange={() =>
                    setFieldErrors((current) =>
                      current.name ? { ...current, name: undefined } : current,
                    )
                  }
                />
              </Field>

              <div className={styles.row}>
                <Field
                  label={ENROL_CONTENT.fields.email.label}
                  htmlFor={ENROL_CONTENT.fields.email.id}
                  error={fieldErrors.email}
                  errorId={emailErrorId}
                >
                  <Input
                    id={ENROL_CONTENT.fields.email.id}
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    disabled={status === "submitting"}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? emailErrorId : undefined}
                    className={fieldErrors.email ? styles.invalid : undefined}
                    onChange={() =>
                      setFieldErrors((current) =>
                        current.email ? { ...current, email: undefined } : current,
                      )
                    }
                  />
                </Field>
                <Field
                  label={ENROL_CONTENT.fields.phone.label}
                  htmlFor={ENROL_CONTENT.fields.phone.id}
                  error={fieldErrors.phone}
                  errorId={phoneErrorId}
                >
                  <Input
                    id={ENROL_CONTENT.fields.phone.id}
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    disabled={status === "submitting"}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={fieldErrors.phone ? phoneErrorId : undefined}
                    className={fieldErrors.phone ? styles.invalid : undefined}
                    onChange={() =>
                      setFieldErrors((current) =>
                        current.phone ? { ...current, phone: undefined } : current,
                      )
                    }
                  />
                </Field>
              </div>

              <Field
                label={ENROL_CONTENT.fields.course.label}
                labelId={`${ENROL_CONTENT.fields.course.id}-label`}
              >
                <div className={styles.selectWrap} ref={courseWrapRef}>
                  <input type="hidden" name="course" value={course.value} />
                  <button
                    id={ENROL_CONTENT.fields.course.id}
                    type="button"
                    className={`${inputControlClass} ${styles.selectTrigger}${
                      courseOpen ? ` ${styles.selectOpen}` : ""
                    }`}
                    aria-haspopup="listbox"
                    aria-expanded={courseOpen}
                    aria-controls={listboxId}
                    aria-labelledby={`${ENROL_CONTENT.fields.course.id}-label ${ENROL_CONTENT.fields.course.id}-value`}
                    disabled={status === "submitting"}
                    onClick={() => setCourseOpen((open) => !open)}
                    onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
                      if (event.key === "ArrowDown" || event.key === "Enter") {
                        event.preventDefault();
                        setCourseOpen(true);
                      }
                    }}
                  >
                    <span
                      id={`${ENROL_CONTENT.fields.course.id}-value`}
                      className={styles.selectValue}
                    >
                      {course.label}
                    </span>
                    <span className={styles.selectChevron} aria-hidden="true">
                      ▾
                    </span>
                  </button>
                  {courseOpen ? (
                    <ul
                      id={listboxId}
                      className={styles.selectMenu}
                      role="listbox"
                      aria-labelledby={`${ENROL_CONTENT.fields.course.id}-label`}
                    >
                      {ENROL_COURSE_OPTIONS.map((option) => {
                        const selected = option.value === course.value;
                        return (
                          <li key={option.value} role="presentation">
                            <button
                              type="button"
                              role="option"
                              aria-selected={selected}
                              className={`${styles.selectOption}${
                                selected ? ` ${styles.selectOptionActive}` : ""
                              }`}
                              onClick={() => {
                                setCourse(option);
                                setCourseOpen(false);
                              }}
                            >
                              {option.label}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </div>
              </Field>

              <Field
                label={ENROL_CONTENT.fields.note.label}
                htmlFor={ENROL_CONTENT.fields.note.id}
              >
                <Textarea
                  id={ENROL_CONTENT.fields.note.id}
                  name="note"
                  rows={4}
                  disabled={status === "submitting"}
                />
              </Field>

              <div
                ref={captchaRef}
                id={captchaMountId}
                className={styles.captcha}
              />

              {error ? <p className={styles.error}>{error}</p> : null}

              <button
                type="submit"
                className={`${buttonStyles.btn} ${styles.submit}${
                  status === "submitting" ? ` ${styles.submitBusy}` : ""
                }`}
                data-magnetic="btn"
                disabled={status === "submitting"}
                aria-busy={status === "submitting"}
              >
                <span className={styles.submitLabel}>
                  {status === "submitting"
                    ? ENROL_CONTENT.sendingLabel
                    : ENROL_CONTENT.submitLabel}
                </span>
                <i className={buttonStyles.icon} aria-hidden="true">
                  {status === "submitting" ? (
                    <span className={styles.brew} />
                  ) : (
                    "→"
                  )}
                </i>
              </button>
      </form>
      {successOpen
        ? createPortal(
            <div className={styles.modalRoot}>
              <button
                type="button"
                className={styles.modalBackdrop}
                aria-label={ENROL_CONTENT.closeLabel}
                onClick={() => setSuccessOpen(false)}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={successTitleId}
                className={styles.modal}
              >
                <h2 id={successTitleId} className={styles.successTitle}>
                  {ENROL_CONTENT.successTitleBefore}{" "}
                  <em className={styles.accent}>
                    {ENROL_CONTENT.successTitleAccent}
                  </em>
                </h2>
                <p className={styles.successBody}>{ENROL_CONTENT.successBody}</p>
                <button
                  ref={closeRef}
                  type="button"
                  className={`${buttonStyles.btn} ${styles.modalClose}`}
                  onClick={() => setSuccessOpen(false)}
                >
                  {ENROL_CONTENT.closeLabel}
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

/**
 * Dark forest enrolment band with Cloudflare Turnstile on the form.
 *
 * @returns Enrol section for the home page.
 */
export function EnrolSection() {
  "use no memo";

  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const card = root.querySelector<HTMLElement>("[data-enrol='card']");
    const shine = root.querySelector<HTMLElement>("[data-enrol='shine']");

    let observer: IntersectionObserver | null = null;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "power3.out" },
      });

      if (shine) {
        tl.fromTo(
          shine,
          { xPercent: -130, opacity: 0.55 },
          { xPercent: 130, opacity: 0, duration: 1.05, ease: "power2.inOut" },
          0,
        );
      }

      if (card) {
        tl.fromTo(
          card,
          { opacity: 0, y: 40, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            immediateRender: false,
          },
          0.08,
        );
      }

      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            tl.play();
            observer?.disconnect();
          }
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
      );
      observer.observe(root);
    }, root);

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="enrol"
      className={styles.section}
      aria-labelledby="enrol-heading"
    >
      <span className={styles.shine} data-enrol="shine" aria-hidden="true" />
      <div className={`${layout.g} ${styles.inner}`}>
        <EnrolForm />
      </div>
    </section>
  );
}
