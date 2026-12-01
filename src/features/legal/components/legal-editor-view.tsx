/**
 * @fileoverview Editor view for one legal document.
 * @module features/legal/components/legal-editor-view
 */

import { LegalEditor } from "@/features/legal/components/legal-editor";
import { readLegal } from "@/features/legal/lib/legal-content";
import type { LegalSlug } from "@/features/legal/lib/legal-slugs";

/**
 * Props for {@link LegalEditorView}.
 */
export type LegalEditorViewProps = {
  slug: LegalSlug;
};

/**
 * Loads one document and renders the editor.
 *
 * @param props - Privacy or terms.
 * @returns Editor view.
 */
export async function LegalEditorView({ slug }: LegalEditorViewProps) {
  const document = await readLegal(slug);

  return (
    <LegalEditor
      slug={slug}
      initialBody={document.body}
      updatedLabel={document.updatedLabel}
    />
  );
}
