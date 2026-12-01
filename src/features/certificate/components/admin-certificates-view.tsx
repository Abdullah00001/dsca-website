/**
 * @fileoverview Admin view to search, add, edit, upload/delete PDFs in bucket, and delete certificates.
 * @module features/certificate/components/admin-certificates-view
 */

"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ADMIN_LEGAL_PATH } from "@/libs/admin-paths";
import layout from "@/styles/layout.module.css";
import adminStyles from "@/features/legal/components/admin.module.css";
import { AdminSignOut } from "@/features/legal/components/admin-sign-out";
import styles from "@/features/certificate/styles/admin-certificates.module.css";
import type { CertificateRecord } from "@/libs/db/certificates";

const COURSE_SUGGESTIONS = [
  "Barista Intermediate",
  "Barista Professional",
  "DSCA Barista Starter Pack",
  "Barista Advance Professional",
  "Food Safety Management",
] as const;

type FormState = {
  roll: string;
  studentName: string;
  courseName: string;
  issueDate: string;
  certificatePdf: string;
};

const EMPTY_FORM: FormState = {
  roll: "",
  studentName: "",
  courseName: "Barista Professional",
  issueDate: "",
  certificatePdf: "",
};

export type AdminCertificatesViewProps = {
  initialItems: CertificateRecord[];
  initialTotal: number;
};

const PAGE_LIMIT = 25;

/**
 * Full certificate management dashboard for signed-in DSCA admins.
 */
export function AdminCertificatesView({
  initialItems,
  initialTotal,
}: AdminCertificatesViewProps) {
  const [items, setItems] = useState<CertificateRecord[]>(initialItems);
  const [total, setTotal] = useState<number>(initialTotal);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadCertificates = useCallback(async (q: string, targetPage: number) => {
    setLoadingList(true);
    try {
      const params = new URLSearchParams({
        q: q.trim(),
        page: String(targetPage),
        limit: String(PAGE_LIMIT),
      });
      const response = await fetch(`/api/admin/certificates?${params.toString()}`, {
        cache: "no-store",
      });
      if (!response.ok) return;
      const data = (await response.json()) as {
        items: CertificateRecord[];
        total: number;
        page: number;
      };
      setItems(data.items);
      setTotal(data.total);
      setPage(data.page);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadCertificates(searchQuery, 1);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, loadCertificates]);

  function clearFileInput() {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setStatus({ text: "" });

    try {
      const url =
        editingId !== null
          ? `/api/admin/certificates/${editingId}`
          : "/api/admin/certificates";
      const method = editingId !== null ? "PUT" : "POST";

      const payloadData = new FormData();
      payloadData.set("roll", form.roll.trim());
      payloadData.set("studentName", form.studentName.trim());
      payloadData.set("courseName", form.courseName.trim());
      payloadData.set("issueDate", form.issueDate.trim());
      payloadData.set("certificatePdf", form.certificatePdf.trim());
      if (selectedFile) {
        payloadData.set("file", selectedFile);
      }

      const response = await fetch(url, {
        method,
        body: payloadData,
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        certificate?: CertificateRecord;
      };

      if (!response.ok || !payload.certificate) {
        setStatus({
          text: payload.error || "Could not save certificate.",
          tone: "error",
        });
        return;
      }

      setStatus({
        text:
          editingId !== null
            ? `Updated roll ${payload.certificate.roll} (${payload.certificate.studentName}).`
            : `Added certificate ${payload.certificate.roll} for ${payload.certificate.studentName}.`,
      });
      setForm(EMPTY_FORM);
      setEditingId(null);
      clearFileInput();
      await loadCertificates(searchQuery, 1);
    } catch {
      setStatus({ text: "Network error while saving.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  function startEdit(record: CertificateRecord) {
    setEditingId(record.id);
    setForm({
      roll: record.roll,
      studentName: record.studentName,
      courseName: record.courseName,
      issueDate: record.issueDate,
      certificatePdf: record.certificatePdf,
    });
    clearFileInput();
    setStatus({ text: `Editing roll ${record.roll}` });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDeleteCurrentPdf() {
    if (editingId === null || !form.certificatePdf) return;
    const confirmed = window.confirm(
      `Remove attached PDF for roll ${form.roll}? If stored in the bucket, the file will be permanently deleted.`,
    );
    if (!confirmed) return;

    setSaving(true);
    try {
      const response = await fetch(
        `/api/admin/certificates/${editingId}?pdfOnly=1`,
        { method: "DELETE" },
      );
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        certificate?: CertificateRecord;
      };
      if (!response.ok || !data.certificate) {
        setStatus({
          text: data.error || "Could not remove certificate PDF.",
          tone: "error",
        });
        return;
      }
      setForm((prev) => ({ ...prev, certificatePdf: "" }));
      setStatus({ text: `Removed PDF for roll ${data.certificate.roll}.` });
      await loadCertificates(searchQuery, page);
    } catch {
      setStatus({ text: "Network error while deleting PDF.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(record: CertificateRecord) {
    const confirmed = window.confirm(
      `Delete certificate roll ${record.roll} (${record.studentName})? Any uploaded PDF in the bucket will also be deleted.`,
    );
    if (!confirmed) return;

    const response = await fetch(`/api/admin/certificates/${record.id}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      setStatus({ text: "Could not delete certificate.", tone: "error" });
      return;
    }
    if (editingId === record.id) {
      setEditingId(null);
      setForm(EMPTY_FORM);
      clearFileInput();
    }
    setStatus({ text: `Deleted certificate ${record.roll}.` });
    await loadCertificates(searchQuery, page);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  return (
    <section className={adminStyles.page}>
      <div className={`${layout.g} ${adminStyles.frame}`}>
        <div className={styles.topRow}>
          <div>
            <p className={adminStyles.kicker}>DSCA admin</p>
            <h1 className={adminStyles.title}>Certificates</h1>
          </div>
          <div className={styles.topActions}>
            <span className={styles.badge}>{total} records</span>
            <Link className={adminStyles.quiet} href={ADMIN_LEGAL_PATH}>
              Legal pages
            </Link>
            <AdminSignOut />
          </div>
        </div>

        {/* Add / Edit Certificate Form */}
        <form className={adminStyles.card} onSubmit={handleSubmit}>
          <h2 className={styles.sectionTitle}>
            {editingId !== null ? "Edit Certificate" : "Add New Certificate"}
          </h2>

          <div className={styles.formGrid}>
            <label className={adminStyles.field}>
              Certificate Roll / ID *
              <input
                className={adminStyles.control}
                type="text"
                required
                placeholder="e.g. 1018"
                value={form.roll}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, roll: event.target.value }))
                }
              />
            </label>

            <label className={adminStyles.field}>
              Student Name *
              <input
                className={adminStyles.control}
                type="text"
                required
                placeholder="Full name printed on certificate"
                value={form.studentName}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    studentName: event.target.value,
                  }))
                }
              />
            </label>

            <label className={adminStyles.field}>
              Course Name *
              <input
                className={adminStyles.control}
                type="text"
                list="dsca-course-options"
                required
                value={form.courseName}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    courseName: event.target.value,
                  }))
                }
              />
              <datalist id="dsca-course-options">
                {COURSE_SUGGESTIONS.map((course) => (
                  <option key={course} value={course} />
                ))}
              </datalist>
            </label>

            <label className={adminStyles.field}>
              Issue Date
              <input
                className={adminStyles.control}
                type="date"
                value={form.issueDate}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    issueDate: event.target.value,
                  }))
                }
              />
            </label>

            <div className={`${adminStyles.field} ${styles.fullSpan}`}>
              <label htmlFor="cert-pdf-upload">
                Upload Certificate PDF (Bucket Storage)
              </label>
              <div className={styles.uploadBox}>
                <input
                  id="cert-pdf-upload"
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  className={styles.fileInput}
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setSelectedFile(file);
                  }}
                />
                {selectedFile ? (
                  <div className={styles.selectedFileRow}>
                    <span className={styles.fileChip}>
                      Selected: {selectedFile.name} (
                      {Math.max(1, Math.round(selectedFile.size / 1024))} KB)
                    </span>
                    <button
                      type="button"
                      className={styles.miniBtn}
                      onClick={clearFileInput}
                    >
                      Clear
                    </button>
                  </div>
                ) : (
                  <span className={styles.uploadHint}>
                    PDF up to 15 MB. Uploading here replaces any previous bucket PDF for this certificate.
                  </span>
                )}
              </div>

              {editingId !== null && form.certificatePdf ? (
                <div className={styles.currentPdfBar}>
                  <span className={styles.currentPdfLabel}>
                    Current PDF attached
                  </span>
                  <div className={styles.rowActions}>
                    <a
                      href={form.certificatePdf}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.miniBtn}
                    >
                      Open PDF ↗
                    </a>
                    <button
                      type="button"
                      className={`${styles.miniBtn} ${styles.miniDanger}`}
                      disabled={saving}
                      onClick={() => void handleDeleteCurrentPdf()}
                    >
                      Delete PDF from Bucket
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <label className={`${adminStyles.field} ${styles.fullSpan}`}>
              Or Paste External Certificate PDF URL (optional fallback)
              <input
                className={adminStyles.control}
                type="url"
                placeholder="https://..."
                value={form.certificatePdf}
                disabled={Boolean(selectedFile)}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    certificatePdf: event.target.value,
                  }))
                }
              />
            </label>
          </div>

          <div className={adminStyles.actions}>
            <button
              className={adminStyles.button}
              type="submit"
              disabled={saving}
            >
              {saving
                ? selectedFile
                  ? "Uploading & Saving..."
                  : "Saving..."
                : editingId !== null
                  ? "Update Certificate"
                  : "Add Certificate"}
            </button>
            {editingId !== null ? (
              <button
                type="button"
                className={adminStyles.quiet}
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                  clearFileInput();
                  setStatus({ text: "" });
                }}
              >
                Cancel edit
              </button>
            ) : null}
          </div>

          <p
            className={adminStyles.status}
            data-tone={status.tone}
            role="status"
          >
            {status.text}
          </p>
        </form>

        {/* Registry Search & Table */}
        <div className={adminStyles.card}>
          <div className={styles.toolbar}>
            <h2 className={styles.sectionTitle} style={{ margin: 0 }}>
              Registry
            </h2>
            <input
              type="search"
              className={styles.searchInput}
              placeholder="Search by roll, student name, or course..."
              aria-label="Search certificates"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Roll</th>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Issued</th>
                  <th>PDF</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", padding: 28 }}>
                      {loadingList
                        ? "Searching certificates..."
                        : "No certificates match this filter."}
                    </td>
                  </tr>
                ) : (
                  items.map((record) => (
                    <tr key={record.id}>
                      <td className={styles.rollCell}>{record.roll}</td>
                      <td>{record.studentName}</td>
                      <td>{record.courseName}</td>
                      <td>{record.issueDate || "—"}</td>
                      <td>
                        {record.certificatePdf ? (
                          <a
                            href={record.certificatePdf}
                            target="_blank"
                            rel="noreferrer"
                            className={styles.miniBtn}
                          >
                            PDF ↗
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <Link
                            href={`/certificate?code=${encodeURIComponent(record.roll)}`}
                            className={styles.miniBtn}
                            target="_blank"
                          >
                            Verify ↗
                          </Link>
                          <button
                            type="button"
                            className={styles.miniBtn}
                            onClick={() => startEdit(record)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className={`${styles.miniBtn} ${styles.miniDanger}`}
                            onClick={() => void handleDelete(record)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className={styles.pager}>
            <p className={styles.pagerMeta}>
              Page {page} of {totalPages} · {total} total
            </p>
            <div className={styles.rowActions}>
              <button
                type="button"
                className={adminStyles.quiet}
                disabled={page <= 1 || loadingList}
                onClick={() => void loadCertificates(searchQuery, page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className={adminStyles.quiet}
                disabled={page >= totalPages || loadingList}
                onClick={() => void loadCertificates(searchQuery, page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
